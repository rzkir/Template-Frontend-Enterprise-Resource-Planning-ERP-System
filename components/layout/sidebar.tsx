"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, CircleHelp } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { COMPANY, NAV_MODULES, moduleFromPath } from "@/lib/navigation";
import { useWorkspace } from "@/context/workspace.context";
import { useCache } from "@/hooks/cache";
import { useOpen } from "@/hooks/service";
import { cn } from "@/lib/utils";

const OPEN_MOBILE = "erp:open-mobile";

function mark(name: string) {
  const parts = name.replace(/^PT\s+/i, "").split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "S") + (parts[1]?.[0] ?? "")).toUpperCase();
}

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const { can, data } = useWorkspace();
  const modules = NAV_MODULES.filter((item) => can(item.id, "view"));
  const pending = data.approvals.filter((item) => item.status === "pending").length;
  const routeModule = moduleFromPath(pathname);
  const [manual, setManual] = React.useState<string | null | undefined>(undefined);
  const openId = manual === undefined ? routeModule : manual;
  const previousModule = React.useRef(routeModule);

  React.useEffect(() => {
    if (previousModule.current === routeModule) return;
    previousModule.current = routeModule;
    setManual(undefined);
  }, [routeModule]);

  const activeHref = modules
    .flatMap((item) => item.items)
    .sort((a, b) => b.href.length - a.href.length)
    .find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))?.href;

  function openModule(module: NavModule) {
    const willOpen = openId !== module.id;
    setManual(willOpen ? module.id : null);
    if (willOpen) {
      router.push(module.href);
      onNavigate?.();
    }
  }

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <Link href="/dashboard" onClick={onNavigate} className="flex items-center gap-3 px-5 py-6">
        <div className="grid size-9 place-items-center rounded-xl bg-sidebar-primary text-sm font-bold text-sidebar-primary-foreground">
          {mark(COMPANY.name)}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-sidebar-accent-foreground">{COMPANY.legalName}</p>
          <p className="truncate text-xs text-sidebar-foreground/60">ERP Workspace</p>
        </div>
      </Link>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4" aria-label="Modul">
        <p className="px-3 pt-2 pb-2 text-[11px] font-medium tracking-wider text-sidebar-foreground/50 uppercase">Modul</p>
        {modules.map((module) => {
          const Icon = module.icon;
          const open = openId === module.id;
          const hasActive = module.href === activeHref || module.items.some((item) => item.href === activeHref);
          return (
            <div key={module.id}>
              <button
                type="button"
                onClick={() => openModule(module)}
                aria-expanded={open}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                  hasActive && !open
                    ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                )}
              >
                <Icon className={cn("size-4 shrink-0", hasActive && "text-sidebar-primary")} />
                <span className="min-w-0 flex-1 truncate">{module.label}</span>
                {module.id === "approvals" && pending > 0 ? (
                  <span className="rounded-full bg-sidebar-primary px-1.5 text-[11px] font-semibold text-sidebar-primary-foreground">{pending}</span>
                ) : null}
                {module.items.length > 0 ? (
                  <ChevronDown className={cn("size-3.5 shrink-0 text-sidebar-foreground/45 transition-transform duration-200", open && "rotate-180")} />
                ) : null}
              </button>
              {module.items.length > 0 ? (
                <div
                  inert={open ? undefined : true}
                  className={cn("grid transition-[grid-template-rows,opacity] duration-200 ease-out", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
                >
                  <div className="overflow-hidden">
                    <ul className="my-1 ml-[21px] space-y-0.5 border-l border-sidebar-border pl-3.5">
                      {module.items.map((item) => {
                        const SubIcon = item.icon;
                        const on = activeHref === item.href;
                        return (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              title={item.description}
                              aria-current={on ? "page" : undefined}
                              onClick={onNavigate}
                              className={cn(
                                "flex w-full items-center gap-2.5 rounded-md py-1.5 pr-2 pl-2 text-left text-[13px] transition-colors",
                                on
                                  ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                                  : "text-sidebar-foreground/65 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
                              )}
                            >
                              <SubIcon className={cn("size-3.5 shrink-0", on ? "text-sidebar-primary" : "text-sidebar-foreground/40")} />
                              <span className="min-w-0 flex-1 truncate">{item.label}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </nav>
      <Link href="/shortcut" onClick={onNavigate} className="m-3 rounded-xl bg-sidebar-accent p-4 transition-colors hover:bg-sidebar-accent/80">
        <p className="flex items-center gap-2 text-xs font-medium text-sidebar-accent-foreground">
          <CircleHelp className="size-3.5" />
          Butuh bantuan?
        </p>
        <p className="mt-1 text-xs text-sidebar-foreground/70">Lihat panduan dan pintasan ERP.</p>
      </Link>
    </div>
  );
}

export function Sidebar() {
  const [sidebar] = useCache("erp.sidebar", "open");
  const collapsed = sidebar === "collapsed";
  const { current, open, close, setOpen } = useOpen<"mobile">();

  React.useEffect(() => {
    function onOpen() {
      open("mobile");
    }
    window.addEventListener(OPEN_MOBILE, onOpen);
    return () => window.removeEventListener(OPEN_MOBILE, onOpen);
  }, [open]);

  return (
    <>
      <aside className={cn("no-print fixed inset-y-0 left-0 z-40 hidden w-64 lg:block", collapsed && "lg:hidden")}>
        <Nav />
      </aside>
      <Sheet open={current === "mobile"} onOpenChange={(next) => setOpen("mobile", next)}>
        <SheetContent side="left" className="w-64 border-0 bg-sidebar p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Navigasi</SheetTitle>
          </SheetHeader>
          <Nav onNavigate={() => close("mobile")} />
        </SheetContent>
      </Sheet>
    </>
  );
}
