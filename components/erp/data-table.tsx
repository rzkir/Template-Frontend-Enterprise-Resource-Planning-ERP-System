"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Columns3, Download, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { exportCsv } from "@/lib/export";
import { cn } from "@/lib/utils";
import { EmptyBlock, ErrorState, controlClass, panelClass } from "@/components/erp/ui";

export type DataColumn<T> = {
  id: string;
  header: string;
  align?: "left" | "right";
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  exportValue?: (row: T) => string;
  cell: (row: T) => React.ReactNode;
};

type Filter<T> = {
  id: string;
  label: string;
  options: { value: string; label: string }[];
  value: (row: T) => string;
};

export function DataTable<T>({
  rows,
  columns,
  getRowId,
  getSearchText,
  filters = [],
  onRowClick,
  selectable = false,
  bulkActions = [],
  emptyTitle = "Belum ada data",
  emptyDescription = "Catatan akan muncul setelah ada data.",
  filename = "data-erp",
}: {
  rows: T[];
  columns: DataColumn<T>[];
  getRowId: (row: T) => string;
  getSearchText: (row: T) => string;
  filters?: Filter<T>[];
  onRowClick?: (row: T) => void;
  selectable?: boolean;
  bulkActions?: { label: string; onClick: (rows: T[]) => void }[];
  emptyTitle?: string;
  emptyDescription?: string;
  filename?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = React.useState(params.get("q") ?? "");
  const [hidden, setHidden] = React.useState<string[]>([]);
  const [selected, setSelected] = React.useState<string[]>([]);
  const [columnsOpen, setColumnsOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const failed = params.get("error") === "1";

  React.useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 280);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  React.useEffect(() => {
    const current = params.get("q") ?? "";
    if (current === q) return;
    const next = new URLSearchParams(params.toString());
    if (q) next.set("q", q);
    else next.delete("q");
    next.delete("page");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }, [q, params, pathname, router]);

  const page = Math.max(1, Number(params.get("page") ?? "1") || 1);
  const sort = params.get("sort") ?? "";
  const dir = params.get("dir") === "desc" ? "desc" : "asc";

  function write(patch: Record<string, string | null>, resetPage = false) {
    const next = new URLSearchParams(params.toString());
    Object.entries(patch).forEach(([key, value]) => {
      if (!value) next.delete(key);
      else next.set(key, value);
    });
    if (resetPage) next.delete("page");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }

  const visible = columns.filter((column) => !hidden.includes(column.id));
  const filtered = rows.filter((row) => {
    const haystack = getSearchText(row).toLowerCase();
    if (q && !haystack.includes(q.toLowerCase())) return false;
    return filters.every((filter) => {
      const selectedValue = params.get(`f_${filter.id}`) ?? "all";
      return selectedValue === "all" || filter.value(row) === selectedValue;
    });
  });
  const sorted = [...filtered].sort((a, b) => {
    const column = columns.find((item) => item.id === sort);
    if (!column?.sortValue) return 0;
    const left = column.sortValue(a);
    const right = column.sortValue(b);
    const result = typeof left === "number" && typeof right === "number" ? left - right : String(left).localeCompare(String(right), "id");
    return dir === "asc" ? result : -result;
  });
  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageRows = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);
  const picked = rows.filter((row) => selected.includes(getRowId(row)));

  function exportRows() {
    exportCsv(
      `${filename}.csv`,
      visible.map((column) => column.header),
      sorted.map((row) => visible.map((column) => column.exportValue?.(row) ?? String(column.sortValue?.(row) ?? ""))),
    );
  }

  if (failed) {
    return (
      <ErrorState
        onRetry={() => {
          setLoading(true);
          write({ error: null });
          window.setTimeout(() => setLoading(false), 280);
        }}
      />
    );
  }

  return (
    <section className={cn(panelClass, "overflow-hidden")}>
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Cari data" className="pl-8" aria-label="Cari data" />
        </div>
        {filters.map((filter) => (
          <select
            key={filter.id}
            aria-label={filter.label}
            className={cn(controlClass, "w-auto min-w-32")}
            value={params.get(`f_${filter.id}`) ?? "all"}
            onChange={(event) => write({ [`f_${filter.id}`]: event.target.value === "all" ? null : event.target.value }, true)}
          >
            <option value="all">{filter.label}</option>
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ))}
        <div className="relative">
          <Button type="button" variant="outline" size="sm" onClick={() => setColumnsOpen((open) => !open)} aria-expanded={columnsOpen}>
            <Columns3 />
            Kolom
          </Button>
          {columnsOpen ? (
            <div className="absolute right-0 z-20 mt-1 w-44 rounded-xl bg-popover p-2 shadow-lg ring-1 ring-foreground/10">
              {columns.map((column) => (
                <label key={column.id} className="flex items-center gap-2 px-2 py-1 text-sm">
                  <input
                    type="checkbox"
                    checked={!hidden.includes(column.id)}
                    onChange={() =>
                      setHidden((current) =>
                        current.includes(column.id) ? current.filter((id) => id !== column.id) : [...current, column.id],
                      )
                    }
                  />
                  {column.header}
                </label>
              ))}
            </div>
          ) : null}
        </div>
        <Button type="button" variant="outline" size="sm" onClick={exportRows}>
          <Download />
          Ekspor
        </Button>
      </div>
      {picked.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-border bg-blue-50/60 px-3 py-2 text-sm dark:bg-blue-500/10">
          <span>{picked.length} dipilih</span>
          {bulkActions.map((action) => (
            <Button key={action.label} type="button" size="sm" variant="outline" onClick={() => action.onClick(picked)}>
              {action.label}
            </Button>
          ))}
        </div>
      ) : null}
      {loading ? (
        <div className="grid gap-2 p-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="h-8 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      ) : pageRows.length === 0 ? (
        <EmptyBlock
          title={q || filters.some((filter) => params.get(`f_${filter.id}`)) ? "Tidak ada hasil" : emptyTitle}
          description={q ? `Tidak ada data yang cocok dengan “${q}”.` : emptyDescription}
        />
      ) : (
        <>
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  {selectable ? (
                    <TableHead className="w-10">
                      <input
                        type="checkbox"
                        aria-label="Pilih semua di halaman ini"
                        checked={pageRows.every((row) => selected.includes(getRowId(row)))}
                        onChange={(event) => {
                          const ids = pageRows.map(getRowId);
                          setSelected((current) =>
                            event.target.checked ? [...new Set([...current, ...ids])] : current.filter((id) => !ids.includes(id)),
                          );
                        }}
                      />
                    </TableHead>
                  ) : null}
                  {visible.map((column) => (
                    <TableHead key={column.id} className={column.align === "right" ? "text-right" : undefined}>
                      {column.sortable ? (
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 font-medium"
                          onClick={() =>
                            write({
                              sort: column.id,
                              dir: sort === column.id && dir === "asc" ? "desc" : "asc",
                            })
                          }
                        >
                          {column.header}
                          {sort === column.id ? (dir === "asc" ? "↑" : "↓") : ""}
                        </button>
                      ) : (
                        column.header
                      )}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageRows.map((row) => (
                  <TableRow
                    key={getRowId(row)}
                    className={onRowClick ? "cursor-pointer" : undefined}
                    onClick={(event) => {
                      if ((event.target as HTMLElement).closest("button,a,input,select,label")) return;
                      onRowClick?.(row);
                    }}
                  >
                    {selectable ? (
                      <TableCell>
                        <input
                          type="checkbox"
                          aria-label="Pilih baris"
                          checked={selected.includes(getRowId(row))}
                          onChange={(event) =>
                            setSelected((current) =>
                              event.target.checked ? [...current, getRowId(row)] : current.filter((id) => id !== getRowId(row)),
                            )
                          }
                        />
                      </TableCell>
                    ) : null}
                    {visible.map((column) => (
                      <TableCell key={column.id} className={cn("text-[13px]", column.align === "right" && "text-right tabular-nums")}>
                        {column.cell(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="grid gap-2 p-3 md:hidden">
            {pageRows.map((row) => (
              <button
                key={getRowId(row)}
                type="button"
                onClick={() => onRowClick?.(row)}
                className="rounded-xl border border-border bg-card p-3 text-left"
              >
                {visible.slice(0, 4).map((column) => (
                  <div key={column.id} className="flex items-start justify-between gap-3 py-0.5 text-sm">
                    <span className="text-muted-foreground">{column.header}</span>
                    <span className="text-right">{column.cell(row)}</span>
                  </div>
                ))}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-border px-3 py-2 text-xs text-muted-foreground">
            <span>
              Menampilkan {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, sorted.length)} dari {sorted.length}
            </span>
            <div className="flex items-center gap-1">
              <Button type="button" variant="outline" size="sm" disabled={safePage <= 1} onClick={() => write({ page: String(safePage - 1) })}>
                Sebelumnya
              </Button>
              <span className="px-2 tabular-nums">
                {safePage}/{pageCount}
              </span>
              <Button type="button" variant="outline" size="sm" disabled={safePage >= pageCount} onClick={() => write({ page: String(safePage + 1) })}>
                Berikutnya
              </Button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
