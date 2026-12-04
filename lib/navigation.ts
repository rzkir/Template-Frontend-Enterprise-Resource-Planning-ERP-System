import type { LucideIcon } from "lucide-react";
import {
  BadgeCheck,
  BarChart3,
  Boxes,
  Briefcase,
  Building2,
  CalendarCheck,
  ClipboardList,
  FileText,
  FolderKanban,
  HandCoins,
  Landmark,
  LayoutDashboard,
  Package,
  Receipt,
  Settings,
  ShoppingCart,
  Truck,
  Users,
  Wallet,
  Warehouse,
} from "lucide-react";
import data from "@/constants/data.json";

const ICONS: Record<string, LucideIcon> = {
  BadgeCheck,
  BarChart3,
  Boxes,
  Briefcase,
  Building2,
  CalendarCheck,
  ClipboardList,
  FileText,
  FolderKanban,
  HandCoins,
  Landmark,
  LayoutDashboard,
  Package,
  Receipt,
  Settings,
  ShoppingCart,
  Truck,
  Users,
  Wallet,
  Warehouse,
};

function iconOf(name: string) {
  return ICONS[name] ?? FileText;
}

export type NavItem = {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
};

export type NavModule = {
  id: ModuleId;
  label: string;
  icon: LucideIcon;
  href: string;
  items: NavItem[];
};

export const NAV_MODULES: NavModule[] = data.navigation.map((item) => ({
  id: item.id as ModuleId,
  label: item.label,
  icon: iconOf(item.icon),
  href: item.href,
  items: item.items.map((link) => ({ ...link, icon: iconOf(link.icon) })),
}));

export const QUICK_LINKS = data.quickLinks.map((item) => ({
  ...item,
  module: item.module as ModuleId,
}));

export type Crumb = { href: string; label: string };

export type RouteMeta = {
  title: string;
  description: string;
  crumbs: Crumb[];
  module: ModuleId;
};

const FLAT: { pattern: string; meta: RouteMeta }[] = [];

for (const nav of NAV_MODULES) {
  for (const item of nav.items) {
    FLAT.push({
      pattern: item.href,
      meta: {
        title: item.label,
        description: item.description,
        module: nav.id,
        crumbs: [
          { href: "/dashboard", label: "Beranda" },
          { href: nav.href, label: nav.label },
          { href: item.href, label: item.label },
        ],
      },
    });
  }
}

FLAT.push(
  {
    pattern: "/hr/employees/new",
    meta: {
      title: "Karyawan baru",
      description: "Lengkapi data pribadi, kepegawaian, dan dokumen.",
      module: "hr",
      crumbs: [
        { href: "/dashboard", label: "Beranda" },
        { href: "/hr/employees", label: "Karyawan" },
        { href: "/hr/employees/new", label: "Baru" },
      ],
    },
  },
  {
    pattern: "/hr/employees/:id",
    meta: {
      title: "Detail karyawan",
      description: "Profil, kehadiran, cuti, dan riwayat.",
      module: "hr",
      crumbs: [
        { href: "/dashboard", label: "Beranda" },
        { href: "/hr/employees", label: "Karyawan" },
        { href: "/hr/employees", label: "Detail" },
      ],
    },
  },
  {
    pattern: "/projects/:id",
    meta: {
      title: "Detail proyek",
      description: "Tugas, tonggak, dan anggaran.",
      module: "projects",
      crumbs: [
        { href: "/dashboard", label: "Beranda" },
        { href: "/projects", label: "Proyek" },
        { href: "/projects", label: "Detail" },
      ],
    },
  },
  {
    pattern: "/login",
    meta: {
      title: "Masuk",
      description: "Masuk ke ruang kerja.",
      module: "dashboard",
      crumbs: [],
    },
  },
  {
    pattern: "/forgot-password",
    meta: {
      title: "Lupa kata sandi",
      description: "Pulihkan akses akun.",
      module: "dashboard",
      crumbs: [],
    },
  },
);

function matches(pattern: string, pathname: string) {
  const left = pattern.split("/").filter(Boolean);
  const right = pathname.split("/").filter(Boolean);
  if (left.length !== right.length) return false;
  return left.every((part, index) => part.startsWith(":") || part === right[index]);
}

export function matchRoute(pathname: string): RouteMeta {
  const found = [...FLAT].sort((a, b) => b.pattern.length - a.pattern.length).find((item) => matches(item.pattern, pathname));
  return (
    found?.meta ?? {
      title: "Sinar ERP",
      description: "Ruang kerja perusahaan.",
      module: "dashboard",
      crumbs: [{ href: "/dashboard", label: "Beranda" }],
    }
  );
}

export function moduleFromPath(pathname: string) {
  return matchRoute(pathname).module;
}
