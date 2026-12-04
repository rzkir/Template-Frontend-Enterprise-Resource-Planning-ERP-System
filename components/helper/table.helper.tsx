"use client";

import * as React from "react";

import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown, Download, LayoutGrid, List, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";

import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

import { cn } from "@/lib/utils";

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
        <InputGroup className="bg-background md:w-72">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="Cari"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
            placeholder="Cari…"
          />
        </InputGroup>
        {filters.map((filter) => {
          const selected = filter.options.find((option) => option.value === active[filter.id]) ?? null;
          return (
            <Combobox
              key={filter.id}
              items={filter.options}
              value={selected}
              onValueChange={(item) => {
                setActive((state) => ({ ...state, [filter.id]: item?.value ?? "" }));
                setPage(0);
              }}
              isItemEqualToValue={(item, picked) => item.value === picked.value}
            >
              <ComboboxInput
                aria-label={filter.label}
                placeholder={`Semua ${filter.label.toLowerCase()}`}
                showClear
                className={cn("bg-background", selected && "border-primary/40 bg-accent")}
              />
              <ComboboxContent>
                <ComboboxEmpty>Tidak ada pilihan.</ComboboxEmpty>
                <ComboboxList>
                  {(item: (typeof filter.options)[number]) => (
                    <ComboboxItem key={item.value} value={item}>
                      {item.label}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          );
        })}
        {activeCount > 0 ? (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setQuery("");
              setActive({});
            }}
          >
            <X /> Reset
          </Button>
        ) : null}
        <div className="flex items-center gap-2 md:ml-auto">
          <span className="text-xs text-muted-foreground tabular-nums">{filtered.length} baris</span>
          <div className="inline-flex rounded-lg border border-[#E3EAF3] bg-white p-0.5 dark:border-white/10 dark:bg-card" role="group" aria-label="Tampilan">
            <Button type="button" size="icon" variant={view === "list" ? "default" : "ghost"} aria-pressed={view === "list"} aria-label="Tampilan daftar" onClick={() => setView("list")}>
              <List />
            </Button>
            <Button type="button" size="icon" variant={view === "grid" ? "default" : "ghost"} aria-pressed={view === "grid"} aria-label="Tampilan kisi" onClick={() => setView("grid")}>
              <LayoutGrid />
            </Button>
          </div>
          <Button type="button" variant="outline" onClick={exportCsv}>
            <Download /> Ekspor
          </Button>
          {toolbarEnd}
        </div>
      </div>
      {selectable && selected.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-border bg-accent/60 px-4 py-2 text-sm">
          <span>{selected.length} dipilih</span>
          {bulkActions.map((action) => (
            <Button
              key={action.label}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => action.onClick(filtered.filter((row) => selected.includes(getRowId(row))))}
            >
              {action.label}
            </Button>
          ))}
        </div>
      ) : null}

      {view === "grid" ? (
        <div className="bg-muted/40 p-4 sm:p-5">
          {columns.some((column) => column.sortValue) ? (
            <div className="mb-4 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-muted-foreground">Urutkan</span>
              {columns
                .filter((column) => column.sortValue && column.header)
                .map((column) => {
                  const sorted = sort?.id === column.id ? sort.dir : null;
                  return (
                    <Button
                      key={column.id}
                      type="button"
                      size="sm"
                      variant={sorted ? "default" : "outline"}
                      onClick={() => toggleSort(column)}
                      className="rounded-full"
                    >
                      {column.header}
                      {sorted === "asc" ? <ArrowUp /> : sorted === "desc" ? <ArrowDown /> : null}
                    </Button>
                  );
                })}
            </div>
          ) : null}
          {visible.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-background px-4 py-16 text-center">
              <p className="font-medium text-foreground">{emptyTitle}</p>
              <p className="mt-1 text-sm text-muted-foreground">{emptyDescription}</p>
            </div>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-4">
              {visible.map((row) => {
                const id = getRowId(row);
                const isSelected = selected.includes(id);
                const titled = columns.filter((column) => column.header);
                const eyebrow = titled[0]?.mono ? titled[0] : null;
                const lead = eyebrow ? titled[1] : titled[0];
                const others = titled.filter((column) => column !== eyebrow && column !== lead);
                const metric = others.find((column) => column.align === "right");
                const rest = others.filter((column) => column !== metric);
                const actions = columns.filter((column) => !column.header);
                const leadText = lead?.sortValue ? String(lead.sortValue(row)) : lead?.exportValue?.(row) ?? "";
                const initials = leadText
                  .split(/\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((word) => word[0]?.toUpperCase())
                  .join("");
                return (
                  <article
                    key={id}
                    onClick={
                      onRowClick
                        ? (event) => {
                          if ((event.target as HTMLElement).closest("button,a,input,select,label")) return;
                          onRowClick(row);
                        }
                        : undefined
                    }
                    className={cn(
                      "group relative flex flex-col rounded-2xl border bg-card text-card-foreground shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-lg",
                      isSelected ? "border-primary ring-3 ring-primary/15" : "border-border hover:border-primary/30",
                      onRowClick && "cursor-pointer",
                    )}
                  >
                    <header className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-4 pb-3">
                      <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">
                        {initials || "•"}
                      </div>
                      <div className="min-w-0">
                        {lead ? <p className="truncate text-[15px] leading-tight font-semibold text-foreground">{lead.cell(row)}</p> : null}
                        {eyebrow ? <p className="mt-1 truncate font-mono text-[11px] text-muted-foreground">{eyebrow.cell(row)}</p> : null}
                      </div>
                      {selectable ? (
                        <input
                          type="checkbox"
                          aria-label="Pilih baris"
                          className="size-4 shrink-0 accent-primary"
                          checked={isSelected}
                          onChange={(event) =>
                            setSelected((current) => (event.target.checked ? [...current, id] : current.filter((item) => item !== id)))
                          }
                        />
                      ) : null}
                    </header>
                    {metric ? (
                      <div className="mx-4 flex items-baseline justify-between gap-3 rounded-xl bg-muted/60 px-3.5 py-2.5">
                        <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{metric.header}</span>
                        <span className="truncate text-lg font-semibold text-foreground tabular-nums">{metric.cell(row)}</span>
                      </div>
                    ) : null}
                    {rest.length > 0 ? (
                      <dl className="flex-1 divide-y divide-border px-4 py-2">
                        {rest.map((column) => (
                          <div key={column.id} className="grid grid-cols-[minmax(0,auto)_minmax(0,1fr)] items-center gap-3 py-2">
                            <dt className="truncate text-xs text-muted-foreground">{column.header}</dt>
                            <dd
                              className={cn(
                                "min-w-0 truncate text-right text-sm font-medium text-foreground",
                                column.mono && "font-mono text-xs",
                                column.align === "right" && "tabular-nums",
                              )}
                            >
                              {column.cell(row)}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <div className="flex-1" />
                    )}
                    {actions.length > 0 ? (
                      <footer className="flex flex-wrap justify-end gap-2 border-t border-border px-4 py-3">
                        {actions.map((column) => (
                          <React.Fragment key={column.id}>{column.cell(row)}</React.Fragment>
                        ))}
                      </footer>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <TooltipProvider delay={300}>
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
                        {column.header ? (
                          <Tooltip>
                            <TooltipTrigger
                              render={
                                column.sortValue ? (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="xs"
                                    onClick={() => toggleSort(column)}
                                    className={cn(
                                      "h-auto px-0 tracking-wider uppercase hover:bg-transparent",
                                      column.align === "right" && "flex-row-reverse",
                                      sorted && "text-foreground",
                                    )}
                                  />
                                ) : (
                                  <span className="inline-flex" />
                                )
                              }
                            >
                              {column.header}
                              {column.sortValue ? (
                                sorted === "asc" ? (
                                  <ArrowUp className="size-3" />
                                ) : sorted === "desc" ? (
                                  <ArrowDown className="size-3" />
                                ) : (
                                  <ChevronsUpDown className="size-3 opacity-40" />
                                )
                              ) : null}
                            </TooltipTrigger>
                            <TooltipContent>
                              {column.tooltip ?? column.header}
                              {column.sortValue ? (sorted === "asc" ? " · menaik" : sorted === "desc" ? " · menurun" : " · klik untuk mengurutkan") : null}
                            </TooltipContent>
                          </Tooltip>
                        ) : null}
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
        </TooltipProvider>
      )}

      <div className="flex items-center justify-between border-t border-[#E3EAF3] bg-[#F4F7FB] px-4 py-2.5 text-xs text-slate-500 dark:border-white/10 dark:bg-white/4 dark:text-slate-400">
        <span className="tabular-nums">
          {filtered.length === 0 ? "0" : `${current * pageSize + 1}–${Math.min(filtered.length, (current + 1) * pageSize)}`} dari {filtered.length}
        </span>
        <div className="flex items-center gap-1">
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Sebelumnya" disabled={current === 0} onClick={() => setPage(current - 1)}>
            <ChevronLeft />
          </Button>
          <span className="px-2 tabular-nums">
            Hal. {current + 1} / {pages}
          </span>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Berikutnya" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
