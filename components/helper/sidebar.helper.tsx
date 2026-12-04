"use client";

import Link from "next/link";
import { PanelLeftClose, Search } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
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
    <div className="flex min-h-0 flex-1 flex-col bg-sidebar text-sidebar-foreground">
      <div className="px-3 pt-4 pb-2">
        <InputGroup className="h-9 rounded-xl border-sidebar-border bg-muted">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Cari menu"
            aria-label="Cari menu"
            className="text-[13px]"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton type="button" variant="ghost" onClick={onSearch} aria-label="Pencarian global" className="h-auto px-1">
              <KbdGroup>
                <Kbd>Ctrl</Kbd>
                <Kbd>K</Kbd>
              </KbdGroup>
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-4" aria-label={label ?? "Menu"}>
        <p className="px-2 py-1.5 text-[13px] font-medium text-sidebar-foreground">{label}</p>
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
                "relative flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                active && "bg-primary/10 font-medium text-primary hover:bg-primary/15 dark:bg-primary/15 dark:text-blue-300 dark:hover:bg-primary/20",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full bg-primary transition-opacity",
                  active ? "opacity-100" : "opacity-0",
                )}
              />
              <Icon className={cn("size-3.5 shrink-0", active && "text-primary dark:text-blue-300")} />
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
      <aside className="no-print hidden w-18 shrink-0 flex-col items-center border-r border-sidebar-border bg-sidebar py-4 md:flex">
        <Link href="/dashboard" className="mb-4 grid size-9 place-items-center rounded-xl bg-zinc-800 text-sm font-semibold text-white" aria-label="Sinar ERP">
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
                        "grid size-9 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                        active && "bg-primary text-white hover:bg-primary hover:text-white",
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
      <aside
        aria-hidden={collapsed}
        className={cn(
          "no-print hidden shrink-0 overflow-hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width,opacity,border-color] duration-300 ease-out lg:flex",
          collapsed ? "w-0 border-transparent opacity-0" : "w-62 opacity-100",
        )}
      >
        <div className={cn("flex h-full w-62 flex-col", collapsed && "pointer-events-none")}>
          <SidebarMenu {...menu} />
          <button type="button" onClick={onToggle} className="flex items-center gap-2 px-4 py-3 text-xs text-muted-foreground">
            <PanelLeftClose className="size-3.5" />
            Ciutkan
            <KbdGroup className="ml-auto">
              <Kbd>Ctrl</Kbd>
              <Kbd>B</Kbd>
            </KbdGroup>
          </button>
        </div>
      </aside>
    </>
  );
}
