"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  CircleHelp,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Sun,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { NAV_MODULES, matchRoute, moduleFromPath } from "@/lib/navigation";
import { ROLE_LABEL } from "@/lib/permissions";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useSession } from "@/context/session.context";
import { useWorkspace } from "@/context/workspace.context";
import { useCache } from "@/hooks/cache";
import { AccessDenied } from "@/components/erp/ui";
import type { ModuleId, RoleId } from "@/types/erp";

type Heading = { title: string; description?: string };
const HeadingContext = React.createContext<{ setOverride: (value: Heading | null) => void } | null>(null);

export function useHeading(title?: string, description?: string) {
  const context = React.useContext(HeadingContext);
  React.useEffect(() => {
    if (!context || !title) return;
    context.setOverride({ title, description });
    return () => context.setOverride(null);
  }, [context, title, description]);
}

const categoryLabel: Record<string, string> = {
  approval: "Persetujuan",
  hr: "SDM",
  finance: "Keuangan",
  inventory: "Inventaris",
  procurement: "Pengadaan",
  sales: "Penjualan",
  project: "Proyek",
  system: "Sistem",
};

export function Shell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { ready, session, signOut, updateSession } = useSession();
  const { data, can, markNotification, markAllNotifications } = useWorkspace();
  const [sidebar, setSidebar] = useCache("erp.sidebar", "open");
  const [theme, setTheme] = useCache("erp.theme");
  const collapsed = sidebar === "collapsed";
  const dark = theme === "dark";
  const [menuState, setMenuState] = React.useState({ path: pathname, query: "" });
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [noticeOpen, setNoticeOpen] = React.useState(false);
  const [helpOpen, setHelpOpen] = React.useState(false);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [userOpen, setUserOpen] = React.useState(false);
  const [noticeFilter, setNoticeFilter] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const [override, setOverride] = React.useState<Heading | null>(null);
  const setOverrideStable = React.useCallback((value: Heading | null) => setOverride(value), []);
  const headingValue = React.useMemo(() => ({ setOverride: setOverrideStable }), [setOverrideStable]);

  React.useEffect(() => {
    if (ready && !session) router.replace("/login");
  }, [ready, session, router]);

  if (menuState.path !== pathname) setMenuState({ path: pathname, query: "" });
  const menuQuery = menuState.path === pathname ? menuState.query : "";

  React.useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "Escape") {
        setSearchOpen(false);
        setNoticeOpen(false);
        setCreateOpen(false);
        setUserOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!ready || !session) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <Spinner className="size-5" />
      </div>
    );
  }

  const meta = matchRoute(pathname);
  const moduleId = moduleFromPath(pathname);
  const allowedModules = NAV_MODULES.filter((item) => can(item.id, "view"));
  const activeHref = allowedModules
    .flatMap((item) => item.items)
    .sort((a, b) => b.href.length - a.href.length)
    .find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))?.href;
  const CurrentIcon = allowedModules.find((item) => item.id === moduleId)?.icon;
  const title = override?.title ?? meta.title;
  const description = override?.description ?? meta.description;
  const unread = data.notifications.filter((item) => !item.read).length;
  const notices = data.notifications.filter((item) => noticeFilter === "all" || item.category === noticeFilter);
  const creates = [
    { href: "/hr/employees/new", label: "Karyawan", module: "hr" as ModuleId },
    { href: "/hr/leave", label: "Pengajuan cuti", module: "hr" as ModuleId },
    { href: "/finance/expenses", label: "Klaim biaya", module: "finance" as ModuleId },
    { href: "/procurement/requests", label: "Permintaan pembelian", module: "procurement" as ModuleId },
    { href: "/sales/leads", label: "Prospek", module: "sales" as ModuleId },
    { href: "/projects", label: "Proyek", module: "projects" as ModuleId },
  ].filter((item) => can(item.module, "create"));

  const results = query.trim().length < 2
    ? []
    : [
        ...data.employees.filter((item) => `${item.firstName} ${item.lastName} ${item.employeeNumber}`.toLowerCase().includes(query.toLowerCase())).map((item) => ({ href: `/hr/employees/${item.id}`, label: `${item.firstName} ${item.lastName}`, hint: "Karyawan" })),
        ...data.products.filter((item) => `${item.name} ${item.sku}`.toLowerCase().includes(query.toLowerCase())).map((item) => ({ href: "/inventory/products", label: item.name, hint: item.sku })),
        ...data.customers.filter((item) => item.name.toLowerCase().includes(query.toLowerCase())).map((item) => ({ href: "/sales/customers", label: item.name, hint: "Pelanggan" })),
        ...data.invoices.filter((item) => `${item.number} ${item.party}`.toLowerCase().includes(query.toLowerCase())).map((item) => ({ href: "/finance/invoices", label: item.number, hint: item.party })),
        ...data.purchaseOrders.filter((item) => item.number.toLowerCase().includes(query.toLowerCase())).map((item) => ({ href: "/procurement/orders", label: item.number, hint: "Pesanan pembelian" })),
        ...data.projects.filter((item) => item.name.toLowerCase().includes(query.toLowerCase())).map((item) => ({ href: `/projects/${item.id}`, label: item.name, hint: "Proyek" })),
      ].slice(0, 8);

  function toggleTheme() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    setTheme(next ? "dark" : "light");
  }

  function toggleSidebar() {
    setSidebar(collapsed ? "open" : "collapsed");
  }

  function switchRole(role: RoleId) {
    const user = data.users.find((item) => item.role === role && item.status === "active");
    if (!user) return;
    updateSession({ userId: user.id, employeeId: user.employeeId, name: user.name, email: user.email, role });
    setUserOpen(false);
  }

  const currentModule = allowedModules.find((item) => item.id === moduleId) ?? allowedModules[0];
  const menuItems = (currentModule?.items ?? []).filter(
    (link) => !menuQuery.trim() || link.label.toLowerCase().includes(menuQuery.toLowerCase()),
  );

  const navigation = (
    <div className="flex min-h-0 flex-1 flex-col bg-white dark:bg-card">
      <div className="px-3 pt-4 pb-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-slate-400" />
          <input
            value={menuQuery}
            onChange={(event) => setMenuState({ path: pathname, query: event.target.value })}
            placeholder="Cari menu"
            aria-label="Cari menu"
            className="h-9 w-full rounded-xl border border-[#EEF1F6] bg-[#F7F8FB] pr-16 pl-9 text-[13px] outline-none placeholder:text-slate-400 focus:border-slate-300 dark:border-white/10 dark:bg-white/5"
          />
          <button type="button" className="absolute top-1/2 right-2 -translate-y-1/2" onClick={() => setSearchOpen(true)} aria-label="Pencarian global">
            <KbdGroup>
              <Kbd>Ctrl</Kbd>
              <Kbd>K</Kbd>
            </KbdGroup>
          </button>
        </div>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-4" aria-label={currentModule?.label ?? "Menu"}>
        <p className="px-2 py-1.5 text-[13px] font-medium text-slate-800 dark:text-slate-100">{currentModule?.label}</p>
        {menuItems.length === 0 ? <p className="px-2 py-2 text-xs text-slate-400">Tidak ada menu yang cocok.</p> : null}
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = item.href === activeHref;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={() => setMobileOpen(false)}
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

  return (
    <HeadingContext.Provider value={headingValue}>
      <TooltipProvider delay={300}>
      <div className="flex h-dvh overflow-hidden bg-background">
        <aside className="no-print hidden w-18 shrink-0 flex-col items-center border-r border-[#EEF1F6] bg-white py-4 md:flex dark:border-white/10 dark:bg-card">
          <Link href="/dashboard" className="mb-4 grid size-9 place-items-center rounded-xl bg-[#111827] text-sm font-semibold text-white" aria-label="Sinar ERP">
            S
          </Link>
          <nav className="flex flex-1 flex-col items-center gap-1.5" aria-label="Modul">
            {allowedModules.map((item) => {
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
          {navigation}
          <button type="button" onClick={toggleSidebar} className="flex items-center gap-2 px-4 py-3 text-xs text-slate-400">
            <PanelLeftClose className="size-3.5" />
            Ciutkan
          </button>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col bg-white dark:bg-background">
          <header className="no-print flex items-start justify-between gap-4 px-6 pt-5">
            <div className="flex min-w-0 items-start gap-3">
              <Button type="button" variant="ghost" size="icon-sm" className="mt-0.5 md:hidden" onClick={() => setMobileOpen(true)} aria-label="Buka navigasi">
                <Menu />
              </Button>
              {collapsed ? (
                <Button type="button" variant="ghost" size="icon-sm" className="mt-0.5 hidden lg:inline-flex" onClick={toggleSidebar} aria-label="Buka menu">
                  <PanelLeftOpen />
                </Button>
              ) : null}
              {CurrentIcon ? (
                <span className="mt-0.5 hidden size-8 place-items-center rounded-lg bg-blue-50 text-[#2563EB] sm:grid">
                  <CurrentIcon className="size-4" />
                </span>
              ) : null}
              <div className="min-w-0">
                <h1 className="truncate text-[22px] leading-tight font-semibold tracking-tight text-slate-950 dark:text-white">{title}</h1>
                <p className="mt-1 text-[13px] text-slate-400">{description}</p>
                <nav aria-label="Jejak halaman" className="mt-1 flex flex-wrap items-center gap-1 text-[11px] text-slate-400">
                  {meta.crumbs.map((crumb, index) => (
                    <React.Fragment key={`${crumb.href}-${crumb.label}`}>
                      {index > 0 ? <span>/</span> : null}
                      <Link href={crumb.href} className="hover:text-slate-700">
                        {crumb.label}
                      </Link>
                    </React.Fragment>
                  ))}
                </nav>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <Tooltip>
                <TooltipTrigger render={<Button type="button" variant="ghost" size="icon-sm" className="text-slate-500" onClick={() => setSearchOpen(true)} aria-label="Pencarian global" />}>
                  <Search />
                </TooltipTrigger>
                <TooltipContent>
                  Cari
                  <Kbd>Ctrl</Kbd>
                  <Kbd>K</Kbd>
                </TooltipContent>
              </Tooltip>
              <div className="relative">
                <Button type="button" variant="ghost" size="icon-sm" className="text-slate-500" onClick={() => setCreateOpen((open) => !open)} aria-label="Buat cepat" aria-expanded={createOpen}>
                  <Plus />
                </Button>
                {createOpen ? (
                  <div className="absolute right-0 z-30 mt-2 w-56 rounded-xl bg-popover p-1 shadow-lg ring-1 ring-foreground/10">
                    {creates.length === 0 ? <p className="px-3 py-2 text-sm text-muted-foreground">Tidak ada tindakan untuk peran ini.</p> : null}
                    {creates.map((item) => (
                      <Link key={item.href} href={item.href} onClick={() => setCreateOpen(false)} className="block rounded-lg px-3 py-2 text-sm hover:bg-muted">
                        {item.label}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
              <div className="relative">
                <Button type="button" variant="ghost" size="icon-sm" className="text-slate-500" onClick={() => setNoticeOpen((open) => !open)} aria-label={`Notifikasi, ${unread} belum dibaca`}>
                  <Bell />
                  {unread > 0 ? <span className="absolute top-1 right-1 size-1.5 rounded-full bg-[#2563EB]" /> : null}
                </Button>
                {noticeOpen ? (
                  <div className="absolute right-0 z-30 mt-2 w-[min(92vw,360px)] rounded-2xl bg-popover p-2 shadow-xl ring-1 ring-foreground/10">
                    <div className="flex items-center justify-between px-2 py-1">
                      <p className="text-sm font-medium">Notifikasi</p>
                      <button type="button" className="text-xs text-[#2563EB]" onClick={markAllNotifications}>
                        Tandai semua dibaca
                      </button>
                    </div>
                    <div className="flex gap-1 overflow-x-auto px-1 py-1">
                      {["all", "approval", "hr", "finance", "inventory", "procurement", "sales", "project"].map((item) => (
                        <button key={item} type="button" onClick={() => setNoticeFilter(item)} className={cn("rounded-full px-2 py-1 text-[11px]", noticeFilter === item ? "bg-blue-50 text-[#2563EB]" : "text-muted-foreground")}>
                          {item === "all" ? "Semua" : categoryLabel[item]}
                        </button>
                      ))}
                    </div>
                    <div className="max-h-80 space-y-1 overflow-y-auto">
                      {notices.length === 0 ? <p className="px-2 py-6 text-center text-sm text-muted-foreground">Tidak ada notifikasi.</p> : null}
                      {notices.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          className="flex w-full flex-col gap-0.5 rounded-xl px-2 py-2 text-left hover:bg-muted"
                          onClick={() => {
                            markNotification(item.id);
                            setNoticeOpen(false);
                            router.push(item.href);
                          }}
                        >
                          <span className="flex items-center gap-2 text-sm font-medium">
                            {!item.read ? <span className="size-1.5 rounded-full bg-[#2563EB]" /> : null}
                            {item.title}
                          </span>
                          <span className="text-xs text-muted-foreground">{item.body}</span>
                          <span className="text-[11px] text-muted-foreground">{formatDateTime(item.createdAt)}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
              <div className="relative ml-1">
                <button type="button" onClick={() => setUserOpen((open) => !open)} className="flex items-center gap-2 rounded-full py-1 pr-1 pl-1 hover:bg-[#F6F7F9]" aria-label="Menu profil">
                  <span className="grid size-8 place-items-center rounded-full bg-linear-to-br from-slate-200 to-slate-400 text-xs font-medium text-slate-800">{session.name.slice(0, 1)}</span>
                  <span className="hidden text-left leading-tight lg:block">
                    <span className="block text-[13px] font-medium text-slate-900 dark:text-white">{session.name}</span>
                    <span className="block text-[11px] text-slate-400">{ROLE_LABEL[session.role]}</span>
                  </span>
                </button>
                {userOpen ? (
                  <div className="absolute right-0 z-30 mt-2 w-64 rounded-2xl bg-popover p-2 shadow-xl ring-1 ring-foreground/10">
                    <p className="px-2 py-1 text-sm font-medium">{session.name}</p>
                    <p className="px-2 pb-2 text-xs text-muted-foreground">{session.email}</p>
                    <label className="grid gap-1 px-2 py-1 text-xs">
                      Simulasikan peran
                      <select className="h-8 rounded-lg border border-input bg-card px-2 text-sm" value={session.role} onChange={(event) => switchRole(event.target.value as RoleId)} aria-label="Simulasikan peran">
                        {data.users.filter((user) => user.status === "active").map((user) => (
                          <option key={user.id} value={user.role}>
                            {ROLE_LABEL[user.role]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <Link href="/settings/preferences" onClick={() => setUserOpen(false)} className="mt-1 block rounded-lg px-2 py-2 text-sm hover:bg-muted">
                      Preferensi
                    </Link>
                    <button type="button" className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-muted" onClick={() => setHelpOpen(true)}>
                      <CircleHelp className="size-4" />
                      Bantuan
                    </button>
                    <button type="button" className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-muted" onClick={toggleTheme}>
                      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
                      {dark ? "Tema terang" : "Tema gelap"}
                    </button>
                    <button
                      type="button"
                      className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-muted"
                      onClick={() => {
                        signOut();
                        router.replace("/login");
                      }}
                    >
                      <LogOut className="size-4" />
                      Keluar
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </header>
          <main className="min-h-0 flex-1 overflow-y-auto px-6 pt-4 pb-8">
            {can(meta.module, "view") ? children : <AccessDenied />}
          </main>
        </div>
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
            {navigation}
          </SheetContent>
        </Sheet>
        <Sheet open={helpOpen} onOpenChange={setHelpOpen}>
          <SheetContent className="overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Bantuan</SheetTitle>
            </SheetHeader>
            <div className="grid gap-3 px-4 text-sm text-muted-foreground">
              <p>Gunakan menu kiri untuk berpindah modul. Izin yang terlihat mengikuti peran di menu profil.</p>
              <p>Kata sandi demo untuk semua akun: <span className="font-medium text-foreground">demo123</span></p>
              <p>Angka keuangan, pajak, dan penggajian belum dihitung oleh mesin akuntansi. Backend wajib memvalidasi ulang.</p>
              <p>Tambahkan <span className="font-medium text-foreground">?error=1</span> pada URL daftar untuk melihat keadaan gagal memuat.</p>
              <Button type="button" variant="outline" onClick={() => router.push(`${pathname}?error=1`)}>
                Lihat keadaan gagal
              </Button>
            </div>
          </SheetContent>
        </Sheet>
        {searchOpen ? (
          <div className="fixed inset-0 z-50 grid place-items-start bg-slate-900/30 px-4 pt-[12vh]" onMouseDown={() => setSearchOpen(false)}>
            <div className="mx-auto w-full max-w-xl overflow-hidden rounded-2xl bg-popover shadow-2xl ring-1 ring-foreground/10" onMouseDown={(event) => event.stopPropagation()}>
              <div className="flex items-center gap-2 border-b border-border px-3">
                <Search className="size-4 text-muted-foreground" />
                <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari karyawan, produk, tagihan, proyek" className="h-12 w-full bg-transparent text-sm outline-none" aria-label="Pencarian lintas modul" />
                <button type="button" onClick={() => setSearchOpen(false)} aria-label="Tutup pencarian">
                  <X className="size-4" />
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto p-2">
                {query.trim().length < 2 ? <p className="px-2 py-6 text-center text-sm text-muted-foreground">Ketik minimal 2 karakter.</p> : null}
                {query.trim().length >= 2 && results.length === 0 ? <p className="px-2 py-6 text-center text-sm text-muted-foreground">Tidak ada hasil untuk peran dan data saat ini.</p> : null}
                {results.map((item) => (
                  <button
                    key={`${item.href}-${item.label}`}
                    type="button"
                    className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm hover:bg-muted"
                    onClick={() => {
                      setSearchOpen(false);
                      setQuery("");
                      router.push(item.href);
                    }}
                  >
                    <span>{item.label}</span>
                    <span className="text-xs text-muted-foreground">{item.hint}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
      </TooltipProvider>
    </HeadingContext.Provider>
  );
}
