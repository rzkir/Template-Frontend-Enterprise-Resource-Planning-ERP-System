"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose } from "lucide-react";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { NAV_MODULES, moduleFromPath, type NavItem, type NavModule } from "@/lib/navigation";
import { useWorkspace } from "@/context/workspace.context";
import { useCache } from "@/hooks/cache";
import { cn } from "@/lib/utils";

const OPEN_MOBILE = "erp:open-mobile";

function SidebarMenu({
  label,
  items,
  activeHref,
  onNavigate,
}: {
  label?: string;
  items: NavItem[];
  activeHref?: string;
  onNavigate: () => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-sidebar text-sidebar-foreground">
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 pt-4 pb-4" aria-label={label ?? "Menu"}>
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

function ModuleRail({ modules, moduleId }: { modules: NavModule[]; moduleId: ModuleId }) {
  return (
    <aside className="no-print hidden w-18 shrink-0 flex-col items-center border-r border-sidebar-border bg-sidebar py-4 md:flex">
      <Link href="/dashboard" className="mb-4 grid size-9 place-items-center rounded-xl bg-zinc-800 text-sm font-semibold text-white" aria-label="Sinar ERP">
        S
      </Link>
      <nav className="flex min-h-0 flex-1 flex-col items-center gap-1.5 overflow-y-auto" aria-label="Modul">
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
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const { can } = useWorkspace();
  const [sidebar, setSidebar] = useCache("erp.sidebar", "open");
  const collapsed = sidebar === "collapsed";
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    function onOpen() {
      setMobileOpen(true);
    }
    window.addEventListener(OPEN_MOBILE, onOpen);
    return () => window.removeEventListener(OPEN_MOBILE, onOpen);
  }, []);

  const moduleId = moduleFromPath(pathname);
  const allowedModules = NAV_MODULES.filter((item) => can(item.id, "view"));
  const activeHref = allowedModules
    .flatMap((item) => item.items)
    .sort((a, b) => b.href.length - a.href.length)
    .find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))?.href;
  const currentModule = allowedModules.find((item) => item.id === moduleId) ?? allowedModules[0];
  const menuItems = currentModule?.items ?? [];

  function toggleSidebar() {
    setSidebar(collapsed ? "open" : "collapsed");
  }

  const menu = (
    <SidebarMenu
      label={currentModule?.label}
      items={menuItems}
      activeHref={activeHref}
      onNavigate={() => setMobileOpen(false)}
    />
  );

  return (
    <>
      <ModuleRail modules={allowedModules} moduleId={moduleId} />
      <aside
        aria-hidden={collapsed}
        className={cn(
          "no-print hidden shrink-0 overflow-hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width,opacity,border-color] duration-300 ease-out lg:flex",
          collapsed ? "w-0 border-transparent opacity-0" : "w-62 opacity-100",
        )}
      >
        <div className={cn("flex h-full w-62 flex-col", collapsed && "pointer-events-none")}>
          {menu}
          <button type="button" onClick={toggleSidebar} className="flex items-center gap-2 px-4 py-3 text-xs text-muted-foreground">
            <PanelLeftClose className="size-3.5" />
            Ciutkan
            <KbdGroup className="ml-auto">
              <Kbd>Ctrl</Kbd>
              <Kbd>B</Kbd>
            </KbdGroup>
          </button>
        </div>
      </aside>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-75 bg-card">
          <SheetHeader>
            <SheetTitle>Sinar ERP</SheetTitle>
          </SheetHeader>
          <div className="flex gap-2 overflow-x-auto px-4">
            {allowedModules.map((item) => (
              <Link key={item.id} href={item.href} onClick={() => setMobileOpen(false)} className="rounded-full bg-muted px-2.5 py-1 text-xs whitespace-nowrap">
                {item.label}
              </Link>
            ))}
          </div>
          {menu}
        </SheetContent>
      </Sheet>
    </>
  );
}
