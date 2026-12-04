"use client";

import Link from "next/link";
import { PanelLeftClose, Search } from "lucide-react";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { NavItem, NavModule } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function SidebarMenu({
  label,
  query,
  items,
  activeHref,
  onQuery,
  onNavigate,
  onSearch,
}: {
  label?: string;
  query: string;
  items: NavItem[];
  activeHref?: string;
  onQuery: (value: string) => void;
  onNavigate: () => void;
  onSearch: () => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white dark:bg-card">
      <div className="px-3 pt-4 pb-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Cari menu"
            aria-label="Cari menu"
            className="h-9 w-full rounded-xl border border-[#EEF1F6] bg-[#F7F8FB] pr-16 pl-9 text-[13px] outline-none placeholder:text-slate-400 focus:border-slate-300 dark:border-white/10 dark:bg-white/5"
          />
          <button type="button" className="absolute top-1/2 right-2 -translate-y-1/2" onClick={onSearch} aria-label="Pencarian global">
            <KbdGroup>
              <Kbd>Ctrl</Kbd>
              <Kbd>K</Kbd>
            </KbdGroup>
          </button>
        </div>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-4" aria-label={label ?? "Menu"}>
        <p className="px-2 py-1.5 text-[13px] font-medium text-slate-800 dark:text-slate-100">{label}</p>
        {items.length === 0 ? <p className="px-2 py-2 text-xs text-slate-400">Tidak ada menu yang cocok.</p> : null}
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.href === activeHref;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] text-slate-500 hover:bg-[#F6F7F9] dark:text-slate-400 dark:hover:bg-white/5",
                active && "bg-[#F3F5F8] font-medium text-slate-900 dark:bg-white/10 dark:text-white",
              )}
            >
              <Icon className="size-3.5 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function Sidebar({
  modules,
  moduleId,
  collapsed,
  onToggle,
  ...menu
}: {
  modules: NavModule[];
  moduleId: ModuleId;
  collapsed: boolean;
  onToggle: () => void;
  label?: string;
  query: string;
  items: NavItem[];
  activeHref?: string;
  onQuery: (value: string) => void;
  onNavigate: () => void;
  onSearch: () => void;
}) {
  return (
    <>
      <aside className="no-print hidden w-18 shrink-0 flex-col items-center border-r border-[#EEF1F6] bg-white py-4 md:flex dark:border-white/10 dark:bg-card">
        <Link href="/dashboard" className="mb-4 grid size-9 place-items-center rounded-xl bg-[#111827] text-sm font-semibold text-white" aria-label="Sinar ERP">
          S
        </Link>
        <nav className="flex flex-1 flex-col items-center gap-1.5" aria-label="Modul">
          {modules.map((item) => {
            const Icon = item.icon;
            const active = item.id === moduleId;
            return (
              <Tooltip key={item.id}>
                <TooltipTrigger
                  render={
                    <Link
                      href={item.href}
                      aria-label={item.label}
                      className={cn(
                        "grid size-9 place-items-center rounded-xl text-slate-400 hover:bg-[#F4F6F8] hover:text-slate-700",
                        active && "bg-[#F3F5F8] text-slate-900 dark:bg-white/10 dark:text-white",
                      )}
                    />
                  }
                >
                  <Icon className="size-4.5" strokeWidth={1.75} />
                </TooltipTrigger>
                <TooltipContent side="right">{item.label}</TooltipContent>
              </Tooltip>
            );
          })}
        </nav>
      </aside>
      <aside className={cn("no-print hidden w-62 shrink-0 flex-col border-r border-[#EEF1F6] bg-white lg:flex dark:border-white/10", collapsed && "lg:hidden")}>
        <SidebarMenu {...menu} />
        <button type="button" onClick={onToggle} className="flex items-center gap-2 px-4 py-3 text-xs text-slate-400">
          <PanelLeftClose className="size-3.5" />
          Ciutkan
        </button>
      </aside>
    </>
  );
}
