"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown, Download, LayoutGrid, List, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type Column<T> = {
  id: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  align?: "left" | "right" | "center";
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  exportValue?: (row: T) => string;
  width?: string;
  mono?: boolean;
};

export type Filter<T> = {
  id: string;
  label: string;
  value: (row: T) => string;
  options: { value: string; label: string }[];
};

type Props<T> = {
  rows: T[];
  columns: Column<T>[];
  getRowId: (row: T) => string;
  getSearchText?: (row: T) => string;
  filters?: Filter<T>[];
  onRowClick?: (row: T) => void;
  pageSize?: number;
  title?: string;
  filename?: string;
  toolbarEnd?: React.ReactNode;
  selectable?: boolean;
  bulkActions?: { label: string; onClick: (rows: T[]) => void }[];
  emptyTitle?: string;
  emptyDescription?: string;
};

export function DataTable<T>({
  rows,
  columns,
  getRowId,
  getSearchText,
  filters = [],
  onRowClick,
  pageSize = 8,
  title,
  filename,
  toolbarEnd,
  selectable = false,
  bulkActions = [],
  emptyTitle = "Tidak ada data",
  emptyDescription = "Coba ubah kata kunci atau filter.",
}: Props<T>) {
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState<Record<string, string>>({});
  const [sort, setSort] = React.useState<{ id: string; dir: "asc" | "desc" } | null>(null);
  const [page, setPage] = React.useState(0);
  const [selected, setSelected] = React.useState<string[]>([]);
  const [view, setView] = React.useState<"list" | "grid">("list");

  const filtered = React.useMemo(() => {
    let out = rows;
    const q = query.trim().toLowerCase();
    if (q && getSearchText) out = out.filter((row) => getSearchText(row).toLowerCase().includes(q));
    for (const filter of filters) {
      const value = active[filter.id];
      if (value) out = out.filter((row) => filter.value(row) === value);
    }
    if (sort) {
      const column = columns.find((item) => item.id === sort.id);
      if (column?.sortValue) {
        const sortValue = column.sortValue;
        out = [...out].sort((a, b) => {
          const x = sortValue(a);
          const y = sortValue(b);
          const result = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
          return sort.dir === "asc" ? result : -result;
        });
      }
    }
    return out;
  }, [rows, query, active, sort, filters, columns, getSearchText]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages - 1);
  const visible = filtered.slice(current * pageSize, current * pageSize + pageSize);
  const activeCount = Object.values(active).filter(Boolean).length + (query ? 1 : 0);

  function toggleSort(column: Column<T>) {
    if (!column.sortValue) return;
    setSort((state) =>
      state?.id !== column.id ? { id: column.id, dir: "asc" } : state.dir === "asc" ? { id: column.id, dir: "desc" } : null,
    );
  }

  function exportCsv() {
    const cols = columns.filter((column) => column.header);
    const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;
    const lines = [cols.map((column) => escape(column.header)).join(",")];
    for (const row of filtered) {
      lines.push(
        cols
          .map((column) => {
            const value = column.exportValue
              ? column.exportValue(row)
              : column.sortValue
                ? String(column.sortValue(row))
                : "";
            return escape(value);
          })
          .join(","),
      );
    }
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${title ?? filename ?? "data"}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#E3EAF3] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.05)] dark:border-white/10 dark:bg-card">
      <div className="flex flex-col gap-3 border-b border-[#E3EAF3] bg-[#F8FAFC] px-4 py-3 md:flex-row md:items-center dark:border-white/10 dark:bg-white/4">
        <div className="relative min-w-0 md:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            aria-label="Cari"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
            placeholder="Cari…"
            className="h-9 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/15"
          />
        </div>
        {filters.map((filter) => (
          <select
            key={filter.id}
            aria-label={filter.label}
            value={active[filter.id] ?? ""}
            onChange={(event) => {
              setActive((state) => ({ ...state, [filter.id]: event.target.value }));
              setPage(0);
            }}
            className={cn(
              "h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-3 focus:ring-primary/15",
              active[filter.id] && "border-primary/40 bg-accent text-accent-foreground",
            )}
          >
            <option value="">Semua {filter.label.toLowerCase()}</option>
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ))}
        {activeCount > 0 ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActive({});
            }}
            className="inline-flex h-9 items-center gap-1 rounded-lg px-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-3.5" /> Reset
          </button>
        ) : null}
        <div className="flex items-center gap-2 md:ml-auto">
          <span className="text-xs text-muted-foreground tabular-nums">{filtered.length} baris</span>
          <div className="inline-flex rounded-lg border border-[#E3EAF3] bg-white p-0.5 dark:border-white/10 dark:bg-card" role="group" aria-label="Tampilan">
            <button type="button" aria-pressed={view === "list"} aria-label="Tampilan daftar" onClick={() => setView("list")} className={cn("grid size-8 place-items-center rounded-md", view === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted")}>
              <List className="size-4" />
            </button>
            <button type="button" aria-pressed={view === "grid"} aria-label="Tampilan kisi" onClick={() => setView("grid")} className={cn("grid size-8 place-items-center rounded-md", view === "grid" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted")}>
              <LayoutGrid className="size-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-input bg-background px-3 text-sm font-medium hover:bg-muted"
          >
            <Download className="size-3.5" /> Ekspor
          </button>
          {toolbarEnd}
        </div>
      </div>
      {selectable && selected.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-border bg-accent/60 px-4 py-2 text-sm">
          <span>{selected.length} dipilih</span>
          {bulkActions.map((action) => (
            <button
              key={action.label}
              type="button"
              onClick={() => action.onClick(filtered.filter((row) => selected.includes(getRowId(row))))}
              className="inline-flex h-8 items-center rounded-lg border border-input bg-background px-2.5 text-xs font-medium hover:bg-muted"
            >
              {action.label}
            </button>
          ))}
        </div>
      ) : null}

      {view === "grid" ? (
        <div className="grid gap-4 bg-[#F4F7FB] p-4 sm:grid-cols-2 xl:grid-cols-3 dark:bg-white/3">
          {visible.length === 0 ? (
            <div className="col-span-full px-4 py-16 text-center">
              <p className="font-medium text-slate-900 dark:text-white">{emptyTitle}</p>
              <p className="mt-1 text-sm text-slate-500">{emptyDescription}</p>
            </div>
          ) : (
            visible.map((row) => {
              const titled = columns.filter((column) => column.header);
              const eyebrow = titled[0]?.mono ? titled[0] : null;
              const lead = eyebrow ? titled[1] : titled[0];
              const rest = titled.filter((column) => column !== eyebrow && column !== lead);
              const actions = columns.filter((column) => !column.header);
              return (
                <article
                  key={getRowId(row)}
                  onClick={
                    onRowClick
                      ? (event) => {
                          if ((event.target as HTMLElement).closest("button,a,input,select,label")) return;
                          onRowClick(row);
                        }
                      : undefined
                  }
                  className={cn(
                    "flex flex-col overflow-hidden rounded-2xl border border-[#E3EAF3] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-[#BFDBFE] hover:shadow-md dark:border-white/10 dark:bg-card",
                    onRowClick && "cursor-pointer",
                  )}
                >
                  <div className="h-1 bg-[#2563EB]" />
                  <div className="flex flex-1 flex-col gap-4 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        {eyebrow ? <p className="font-mono text-[11px] tracking-wide text-slate-400 uppercase">{eyebrow.cell(row)}</p> : null}
                        {lead ? <p className="mt-1 truncate text-base font-semibold text-slate-900 dark:text-white">{lead.cell(row)}</p> : null}
                      </div>
                      {selectable ? (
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
                      ) : null}
                    </div>
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
                      {rest.map((column) => (
                        <div key={column.id} className="min-w-0">
                          <dt className="text-[11px] font-medium tracking-wide text-slate-400 uppercase">{column.header}</dt>
                          <dd className={cn("mt-1 truncate text-sm text-slate-800 dark:text-slate-100", column.mono && "font-mono text-xs", column.align === "right" && "tabular-nums")}>{column.cell(row)}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  {actions.length > 0 ? (
                    <div className="flex justify-end gap-2 border-t border-[#E3EAF3] bg-[#F8FAFC] px-4 py-3 dark:border-white/10 dark:bg-white/4">
                      {actions.map((column) => (
                        <React.Fragment key={column.id}>{column.cell(row)}</React.Fragment>
                      ))}
                    </div>
                  ) : null}
                </article>
              );
            })
          )}
        </div>
      ) : (
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-[#F4F7FB] dark:bg-white/5">
              {selectable ? (
                <th scope="col" className="sticky top-0 w-10 border-b border-border px-4 py-2.5">
                  <input
                    type="checkbox"
                    aria-label="Pilih semua di halaman ini"
                    checked={visible.length > 0 && visible.every((row) => selected.includes(getRowId(row)))}
                    onChange={(event) => {
                      const ids = visible.map(getRowId);
                      setSelected((current) =>
                        event.target.checked ? [...new Set([...current, ...ids])] : current.filter((id) => !ids.includes(id)),
                      );
                    }}
                  />
                </th>
              ) : null}
              {columns.map((column) => {
                const sorted = sort?.id === column.id ? sort.dir : null;
                return (
                  <th
                    key={column.id}
                    scope="col"
                    style={column.width ? { width: column.width } : undefined}
                    aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
                    className={cn(
                      "sticky top-0 border-b border-[#E3EAF3] bg-[#F4F7FB] px-4 py-3 text-[11px] font-semibold tracking-wider whitespace-nowrap text-slate-500 uppercase dark:border-white/10 dark:bg-white/5 dark:text-slate-400",
                      column.align === "right" ? "text-right" : column.align === "center" ? "text-center" : "text-left",
                    )}
                  >
                    {column.sortValue ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(column)}
                        className={cn(
                          "inline-flex items-center gap-1 tracking-wider uppercase hover:text-foreground",
                          column.align === "right" && "flex-row-reverse",
                          sorted && "text-foreground",
                        )}
                      >
                        {column.header}
                        {sorted === "asc" ? (
                          <ArrowUp className="size-3" />
                        ) : sorted === "desc" ? (
                          <ArrowDown className="size-3" />
                        ) : (
                          <ChevronsUpDown className="size-3 opacity-40" />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0)} className="px-4 py-16 text-center">
                  <p className="font-medium">{emptyTitle}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{emptyDescription}</p>
                </td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr
                  key={getRowId(row)}
                  onClick={
                    onRowClick
                      ? (event) => {
                          if ((event.target as HTMLElement).closest("button,a,input,select,label")) return;
                          onRowClick(row);
                        }
                      : undefined
                  }
                    className={cn(
                    "group border-b border-[#EEF2F7] transition-colors last:border-0 odd:bg-white even:bg-[#F8FAFC] hover:bg-[#EFF6FF] dark:border-white/10 dark:odd:bg-transparent dark:even:bg-white/3 dark:hover:bg-white/6",
                    onRowClick && "cursor-pointer",
                  )}
                >
                  {selectable ? (
                    <td className="px-4 py-3">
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
                    </td>
                  ) : null}
                  {columns.map((column, index) => (
                    <td
                      key={column.id}
                      className={cn(
                        "px-4 py-3.5 whitespace-nowrap text-slate-700 dark:text-slate-200",
                        column.align === "right" ? "text-right tabular-nums" : column.align === "center" ? "text-center" : "text-left",
                        column.mono && "font-mono text-xs text-muted-foreground",
                        index === 0 &&
                          onRowClick &&
                          "relative before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-primary before:opacity-0 group-hover:before:opacity-100",
                      )}
                    >
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      )}

      <div className="flex items-center justify-between border-t border-[#E3EAF3] bg-[#F4F7FB] px-4 py-2.5 text-xs text-slate-500 dark:border-white/10 dark:bg-white/4 dark:text-slate-400">
        <span className="tabular-nums">
          {filtered.length === 0 ? "0" : `${current * pageSize + 1}–${Math.min(filtered.length, (current + 1) * pageSize)}`} dari {filtered.length}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Sebelumnya"
            disabled={current === 0}
            onClick={() => setPage(current - 1)}
            className="grid size-7 place-items-center rounded-md hover:bg-muted disabled:opacity-40"
          >
            <ChevronLeft className="size-4" />
          </button>
          <span className="px-2 tabular-nums">
            Hal. {current + 1} / {pages}
          </span>
          <button
            type="button"
            aria-label="Berikutnya"
            disabled={current >= pages - 1}
            onClick={() => setPage(current + 1)}
            className="grid size-7 place-items-center rounded-md hover:bg-muted disabled:opacity-40"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
