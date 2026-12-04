"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  CircleHelp,
  LogOut,
  Menu,
  Monitor,
  Moon,
  PanelLeftOpen,
  Plus,
  Search,
  Sun,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { NAV_MODULES, QUICK_LINKS, matchRoute, moduleFromPath } from "@/lib/navigation";
import { ROLE_LABEL } from "@/lib/permissions";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useSession } from "@/context/session.context";
import { readCookie } from "@/service/cookies.service";
import { useWorkspace } from "@/context/workspace.context";
import { useCache } from "@/hooks/cache";
import { nextTheme, useTheme } from "@/context/thema.context";
import { readCache } from "@/service/cache.service";
import { AccessDenied } from "@/components/erp/ui";
import { LogoutSplashScreen } from "@/components/helper/spleshscreen.helper";
import { Sidebar, SidebarMenu } from "@/components/helper/sidebar.helper";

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

const shortcuts = [
  { label: "Cari", keys: ["Ctrl", "K"] },
  { label: "Menu", keys: ["Ctrl", "B"] },
  { label: "Buat cepat", keys: ["Ctrl", "N"] },
  { label: "Notifikasi", keys: ["Ctrl", "Shift", "M"] },
  { label: "Bantuan", keys: ["Ctrl", "/"] },
  { label: "Tema", keys: ["Ctrl", "\\"] },
] as const;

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
  const { theme, setTheme } = useTheme();
  const collapsed = sidebar === "collapsed";
  const [menuState, setMenuState] = React.useState({ path: pathname, query: "" });
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [noticeOpen, setNoticeOpen] = React.useState(false);
  const [helpOpen, setHelpOpen] = React.useState(false);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [userOpen, setUserOpen] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);
  const [logoutName, setLogoutName] = React.useState("");
  const signOutRef = React.useRef(signOut);
  React.useEffect(() => {
    signOutRef.current = signOut;
  }, [signOut]);
  const finishLogout = React.useCallback(() => {
    signOutRef.current();
    router.replace("/login");
  }, [router]);
  const [noticeFilter, setNoticeFilter] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const [override, setOverride] = React.useState<Heading | null>(null);
  const setOverrideStable = React.useCallback((value: Heading | null) => setOverride(value), []);
  const headingValue = React.useMemo(() => ({ setOverride: setOverrideStable }), [setOverrideStable]);

  React.useEffect(() => {
    if (loggingOut || !ready || session || readCookie("erp_session")) return;
    router.replace("/login");
  }, [loggingOut, ready, session, router]);

  if (menuState.path !== pathname) setMenuState({ path: pathname, query: "" });
  const menuQuery = menuState.path === pathname ? menuState.query : "";

  React.useEffect(() => {
    function typing(target: EventTarget | null) {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSearchOpen(false);
        setNoticeOpen(false);
        setCreateOpen(false);
        setUserOpen(false);
        setHelpOpen(false);
        return;
      }
      const mod = event.metaKey || event.ctrlKey;
      if (!mod || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === "k" && !event.shiftKey) {
        event.preventDefault();
        setSearchOpen(true);
        setCreateOpen(false);
        setNoticeOpen(false);
        setUserOpen(false);
        return;
      }
      if (typing(event.target)) return;
      if (key === "b" && !event.shiftKey) {
        event.preventDefault();
        setSidebar(readCache("erp.sidebar") === "collapsed" ? "open" : "collapsed");
        return;
      }
      if (key === "n" && !event.shiftKey) {
        event.preventDefault();
        setCreateOpen((open) => !open);
        setNoticeOpen(false);
        setUserOpen(false);
        setSearchOpen(false);
        return;
      }
      if (key === "m" && event.shiftKey) {
        event.preventDefault();
        setNoticeOpen((open) => !open);
        setCreateOpen(false);
        setUserOpen(false);
        setSearchOpen(false);
        return;
      }
      if (key === "/" && !event.shiftKey) {
        event.preventDefault();
        setHelpOpen(true);
        return;
      }
      if (key === "\\" && !event.shiftKey) {
        event.preventDefault();
        setTheme(nextTheme(theme));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSidebar, setTheme, theme]);

  if (loggingOut) {
    return <LogoutSplashScreen open name={logoutName} onDone={finishLogout} />;
  }

  if (!ready || !session) return null;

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
  const creates = QUICK_LINKS.filter((item) => can(item.module, "create"));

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

  const themeChoices = [
    { id: "system" as const, label: "Perangkat", icon: Monitor },
    { id: "light" as const, label: "Terang", icon: Sun },
    { id: "dark" as const, label: "Gelap", icon: Moon },
  ];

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

  const menu = (
    <SidebarMenu
      label={currentModule?.label}
      query={menuQuery}
      items={menuItems}
      activeHref={activeHref}
      onQuery={(value) => setMenuState({ path: pathname, query: value })}
      onNavigate={() => setMobileOpen(false)}
      onSearch={() => setSearchOpen(true)}
    />
  );

  return (
    <HeadingContext.Provider value={headingValue}>
      <TooltipProvider delay={300}>
      <div className="flex h-dvh overflow-hidden bg-background">
        <Sidebar
          modules={allowedModules}
          moduleId={moduleId}
          collapsed={collapsed}
          onToggle={toggleSidebar}
          label={currentModule?.label}
          query={menuQuery}
          items={menuItems}
          activeHref={activeHref}
          onQuery={(value) => setMenuState({ path: pathname, query: value })}
          onNavigate={() => setMobileOpen(false)}
          onSearch={() => setSearchOpen(true)}
        />
        <div className="flex min-w-0 flex-1 flex-col bg-background text-foreground">
          <header className="no-print flex items-start justify-between gap-4 px-6 pt-5">
            <div className="flex min-w-0 items-start gap-3">
              <Button type="button" variant="ghost" size="icon-sm" className="mt-0.5 md:hidden" onClick={() => setMobileOpen(true)} aria-label="Buka navigasi">
                <Menu />
              </Button>
              {collapsed ? (
                <Tooltip>
                  <TooltipTrigger render={<Button type="button" variant="ghost" size="icon-sm" className="mt-0.5 hidden animate-in fade-in slide-in-from-left-2 duration-300 lg:inline-flex" onClick={toggleSidebar} aria-label="Buka menu" />}>
                    <PanelLeftOpen />
                  </TooltipTrigger>
                  <TooltipContent>
                    Buka menu
                    <KbdGroup>
                      <Kbd>Ctrl</Kbd>
                      <Kbd>B</Kbd>
                    </KbdGroup>
                  </TooltipContent>
                </Tooltip>
              ) : null}
              {CurrentIcon ? (
                <span className="mt-0.5 hidden size-8 place-items-center rounded-lg bg-accent text-primary sm:grid">
                  <CurrentIcon className="size-4" />
                </span>
              ) : null}
              <div className="min-w-0">
                <h1 className="truncate text-[22px] leading-tight font-semibold tracking-tight text-foreground">{title}</h1>
                <p className="mt-1 text-[13px] text-muted-foreground">{description}</p>
                <nav aria-label="Jejak halaman" className="mt-1 flex flex-wrap items-center gap-1 text-[11px] text-muted-foreground">
                  {meta.crumbs.map((crumb, index) => (
                    <React.Fragment key={`${crumb.href}-${crumb.label}`}>
                      {index > 0 ? <span>/</span> : null}
                      <Link href={crumb.href} className="hover:text-foreground">
                        {crumb.label}
                      </Link>
                    </React.Fragment>
                  ))}
                </nav>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <Tooltip>
                <TooltipTrigger render={<Button type="button" variant="ghost" size="icon-sm" className="text-muted-foreground" onClick={() => setSearchOpen(true)} aria-label="Pencarian global" />}>
                  <Search />
                </TooltipTrigger>
                <TooltipContent>
                  Cari
                  <KbdGroup>
                    <Kbd>Ctrl</Kbd>
                    <Kbd>K</Kbd>
                  </KbdGroup>
                </TooltipContent>
              </Tooltip>
              <div className="relative">
                <Tooltip>
                  <TooltipTrigger render={<Button type="button" variant="ghost" size="icon-sm" className="text-muted-foreground" onClick={() => setCreateOpen((open) => !open)} aria-label="Buat cepat" aria-expanded={createOpen} />}>
                    <Plus />
                  </TooltipTrigger>
                  <TooltipContent>
                    Buat cepat
                    <KbdGroup>
                      <Kbd>Ctrl</Kbd>
                      <Kbd>N</Kbd>
                    </KbdGroup>
                  </TooltipContent>
                </Tooltip>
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
                <Tooltip>
                  <TooltipTrigger render={<Button type="button" variant="ghost" size="icon-sm" className="text-muted-foreground" onClick={() => setNoticeOpen((open) => !open)} aria-label={`Notifikasi, ${unread} belum dibaca`} />}>
                    <Bell />
                    {unread > 0 ? <span className="absolute top-1 right-1 size-1.5 rounded-full bg-primary" /> : null}
                  </TooltipTrigger>
                  <TooltipContent>
                    Notifikasi
                    <KbdGroup>
                      <Kbd>Ctrl</Kbd>
                      <Kbd>Shift</Kbd>
                      <Kbd>M</Kbd>
                    </KbdGroup>
                  </TooltipContent>
                </Tooltip>
                {noticeOpen ? (
                  <div className="absolute right-0 z-30 mt-2 w-[min(92vw,360px)] rounded-2xl bg-popover p-2 shadow-xl ring-1 ring-foreground/10">
                    <div className="flex items-center justify-between px-2 py-1">
                      <p className="text-sm font-medium">Notifikasi</p>
                      <button type="button" className="text-xs text-primary" onClick={markAllNotifications}>
                        Tandai semua dibaca
                      </button>
                    </div>
                    <div className="flex gap-1 overflow-x-auto px-1 py-1">
                      {["all", "approval", "hr", "finance", "inventory", "procurement", "sales", "project"].map((item) => (
                        <button key={item} type="button" onClick={() => setNoticeFilter(item)} className={cn("rounded-full px-2 py-1 text-[11px]", noticeFilter === item ? "bg-accent text-primary" : "text-muted-foreground")}>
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
                            {!item.read ? <span className="size-1.5 rounded-full bg-primary" /> : null}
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
                <button type="button" onClick={() => setUserOpen((open) => !open)} className="flex items-center gap-2 rounded-full py-1 pr-1 pl-1 hover:bg-muted" aria-label="Menu profil">
                  <span className="grid size-8 place-items-center rounded-full bg-linear-to-br from-slate-200 to-slate-400 text-xs font-medium text-slate-800">{session.name.slice(0, 1)}</span>
                  <span className="hidden text-left leading-tight lg:block">
                    <span className="block text-[13px] font-medium text-foreground">{session.name}</span>
                    <span className="block text-[11px] text-muted-foreground">{ROLE_LABEL[session.role]}</span>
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
                    <div className="px-2 py-2">
                      <p className="mb-1.5 text-xs text-muted-foreground">Tema</p>
                      <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1" role="group" aria-label="Tema">
                        {themeChoices.map((item) => {
                          const Icon = item.icon;
                          const active = theme === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              aria-pressed={active}
                              className={cn(
                                "flex flex-col items-center gap-1 rounded-md px-1 py-1.5 text-[11px] text-muted-foreground",
                                active && "bg-background font-medium text-foreground shadow-sm",
                              )}
                              onClick={() => setTheme(item.id)}
                            >
                              <Icon className="size-3.5" />
                              {item.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-muted"
                      onClick={() => {
                        setLogoutName(session.name);
                        setUserOpen(false);
                        setLoggingOut(true);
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
            {menu}
          </SheetContent>
        </Sheet>
        <Sheet open={helpOpen} onOpenChange={setHelpOpen}>
          <SheetContent className="overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Bantuan</SheetTitle>
            </SheetHeader>
            <div className="grid gap-3 px-4 text-sm text-muted-foreground">
              <div className="grid gap-2 text-foreground">
                {shortcuts.map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-3">
                    <span>{item.label}</span>
                    <KbdGroup>
                      {item.keys.map((key) => (
                        <Kbd key={key}>{key}</Kbd>
                      ))}
                    </KbdGroup>
                  </div>
                ))}
              </div>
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
