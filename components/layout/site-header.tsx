"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Menu, PanelLeftOpen, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { QUICK_LINKS } from "@/lib/navigation";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useSession } from "@/context/session.context";
import { useWorkspace } from "@/context/workspace.context";
import { useCache } from "@/hooks/cache";
import { useShortcut, useShortcuts } from "@/context/shorcut.context";
import { ThemeToggle } from "@/components/layout/theme.toggle";
import { ProfileMenu } from "@/components/layout/profile.menu";
import { LogoutSplashScreen } from "@/components/helper/spleshscreen.helper";

const OPEN_MOBILE = "erp:open-mobile";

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

type Heading = { title: string; description?: string };
const HeadingContext = React.createContext<{
  setOverride: (value: Heading | null) => void;
  override: Heading | null;
} | null>(null);

function sameHeading(current: Heading | null, next: Heading | null) {
  if (current === next) return true;
  if (!current || !next) return false;
  return current.title === next.title && current.description === next.description;
}

export function useHeading(title?: string, description?: string) {
  const setOverride = React.useContext(HeadingContext)?.setOverride;
  React.useEffect(() => {
    if (!setOverride || !title) return;
    setOverride({ title, description });
    return () => setOverride(null);
  }, [setOverride, title, description]);
}

export function HeadingProvider({ children }: { children: React.ReactNode }) {
  const [override, setOverride] = React.useState<Heading | null>(null);
  const setOverrideStable = React.useCallback((value: Heading | null) => {
    setOverride((current) => (sameHeading(current, value) ? current : value));
  }, []);
  const value = React.useMemo(() => ({ setOverride: setOverrideStable, override }), [setOverrideStable, override]);
  return <HeadingContext.Provider value={value}>{children}</HeadingContext.Provider>;
}

export function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const { session, signOut } = useSession();
  const { data, can, markNotification, markAllNotifications } = useWorkspace();
  const shortcuts = useShortcuts();
  const [sidebar, setSidebar] = useCache("erp.sidebar", "open");
  const collapsed = sidebar === "collapsed";
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [noticeOpen, setNoticeOpen] = React.useState(false);
  const [helpOpen, setHelpOpen] = React.useState(false);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [userOpen, setUserOpen] = React.useState(false);
  const [themeOpen, setThemeOpen] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);
  const [logoutName, setLogoutName] = React.useState("");
  const [noticeFilter, setNoticeFilter] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const searchRef = React.useRef<HTMLDivElement>(null);
  const signOutRef = React.useRef(signOut);
  React.useEffect(() => {
    signOutRef.current = signOut;
  }, [signOut]);
  const finishLogout = React.useCallback(() => {
    signOutRef.current();
    router.replace("/login");
  }, [router]);

  const openSearch = React.useCallback(() => {
    setSearchOpen(true);
    setCreateOpen(false);
    setNoticeOpen(false);
    setUserOpen(false);
    setThemeOpen(false);
    searchRef.current?.querySelector("input")?.focus();
  }, []);
  useShortcut("escape", () => {
    setSearchOpen(false);
    setNoticeOpen(false);
    setCreateOpen(false);
    setUserOpen(false);
    setThemeOpen(false);
    setHelpOpen(false);
  });
  useShortcut("search", openSearch);
  useShortcut("create", () => {
    setCreateOpen((open) => !open);
    setNoticeOpen(false);
    setUserOpen(false);
    setThemeOpen(false);
    setSearchOpen(false);
  });
  useShortcut("notice", () => {
    setNoticeOpen((open) => !open);
    setCreateOpen(false);
    setUserOpen(false);
    setThemeOpen(false);
    setSearchOpen(false);
  });
  useShortcut("help", () => setHelpOpen(true));

  React.useEffect(() => {
    if (!searchOpen) return;
    function onPointer(event: PointerEvent) {
      if (!searchRef.current?.contains(event.target as Node)) setSearchOpen(false);
    }
    window.addEventListener("pointerdown", onPointer);
    return () => window.removeEventListener("pointerdown", onPointer);
  }, [searchOpen]);

  if (!session) return null;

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
      ...data.projects.filter((item) => item.name.toLowerCase().includes(query.toLowerCase())).map((item) => ({ href: `/dashboard/project/${item.id}`, label: item.name, hint: "Proyek" })),
    ].slice(0, 8);

  if (loggingOut) {
    return <LogoutSplashScreen open name={logoutName} onDone={finishLogout} />;
  }

  return (
    <>
      <header className="no-print flex items-center justify-between gap-4 px-6 py-4">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Button type="button" variant="ghost" size="icon-sm" className="md:hidden" onClick={() => window.dispatchEvent(new Event(OPEN_MOBILE))} aria-label="Buka navigasi">
            <Menu />
          </Button>
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger render={<Button type="button" variant="ghost" size="icon-sm" className="hidden animate-in fade-in slide-in-from-left-2 duration-300 lg:inline-flex" onClick={() => setSidebar("open")} aria-label="Buka menu" />}>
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
          <div ref={searchRef} className="relative w-full max-w-md">
            <InputGroup className="h-9 rounded-xl bg-muted">
              <InputGroupAddon>
                <Search />
              </InputGroupAddon>
              <InputGroupInput
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                placeholder="Cari karyawan, produk, tagihan, proyek"
                aria-label="Pencarian lintas modul"
                className="text-[13px]"
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton type="button" variant="ghost" onClick={openSearch} aria-label="Pencarian global" className="h-auto px-1">
                  <KbdGroup>
                    <Kbd>Ctrl</Kbd>
                    <Kbd>K</Kbd>
                  </KbdGroup>
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            {searchOpen ? (
              <div className="absolute top-full right-0 left-0 z-30 mt-2 overflow-hidden rounded-2xl bg-popover shadow-xl ring-1 ring-foreground/10">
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
            ) : null}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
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
              <TooltipTrigger render={<Button type="button" variant="ghost" size="icon-sm" className="text-muted-foreground" onClick={() => setNoticeOpen((open) => !open)} aria-label={`Notifikasi, ${unread} belum dibaca`} aria-expanded={noticeOpen} />}>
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
          <ThemeToggle
            open={themeOpen}
            onOpenChange={(open) => {
              setThemeOpen(open);
              if (open) setUserOpen(false);
            }}
          />
          <ProfileMenu
            open={userOpen}
            onOpenChange={(open) => {
              setUserOpen(open);
              if (open) setThemeOpen(false);
            }}
            onHelp={() => setHelpOpen(true)}
            onLogout={() => {
              setLogoutName(session.name);
              setLoggingOut(true);
            }}
          />
        </div>
      </header>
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
    </>
  );
}
