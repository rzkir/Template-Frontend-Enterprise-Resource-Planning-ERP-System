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

import { routeMeta } from "@/hooks/metadata";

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

export const COMPANY = {
  name: data.company.name,
  legalName: data.company.legalName,
};

function crumbsFor(pattern: string): Crumb[] {
  if (pattern === "/login" || pattern === "/forgot-password") return [];
  if (pattern === "/hr/employees/new") {
    return [
      { href: "/dashboard", label: "Beranda" },
      { href: "/hr/employees", label: "Karyawan" },
      { href: "/hr/employees/new", label: "Baru" },
    ];
  }
  if (pattern === "/hr/employees/:id") {
    return [
      { href: "/dashboard", label: "Beranda" },
      { href: "/hr/employees", label: "Karyawan" },
      { href: "/hr/employees", label: "Detail" },
    ];
  }
  if (pattern === "/shortcut") {
    return [
      { href: "/dashboard", label: "Beranda" },
      { href: "/shortcut", label: "Pintasan" },
    ];
  }
  if (pattern === "/dashboard/project/:id") {
    return [
      { href: "/dashboard", label: "Beranda" },
      { href: "/dashboard/project", label: "Proyek" },
      { href: "/dashboard/project", label: "Detail" },
    ];
  }
  const nav = NAV_MODULES.find((item) =>
    item.items.some((link) => link.href === pattern),
  );
  const link = nav?.items.find((item) => item.href === pattern);
  if (!nav || !link) return [{ href: "/dashboard", label: "Beranda" }];
  return [
    { href: "/dashboard", label: "Beranda" },
    { href: nav.href, label: nav.label },
    { href: link.href, label: link.label },
  ];
}

const FLAT: { pattern: string; meta: RouteMeta }[] = routeMeta.map((item) => ({
  pattern: item.pattern,
  meta: {
    title: item.meta.title,
    description: item.meta.description,
    module: item.meta.role,
    crumbs: crumbsFor(item.pattern),
  },
}));

function matches(pattern: string, pathname: string) {
  const left = pattern.split("/").filter(Boolean);
  const right = pathname.split("/").filter(Boolean);
  if (left.length !== right.length) return false;
  return left.every(
    (part, index) => part.startsWith(":") || part === right[index],
  );
}

export function matchRoute(pathname: string): RouteMeta {
  const found = [...FLAT]
    .sort((a, b) => b.pattern.length - a.pattern.length)
    .find((item) => matches(item.pattern, pathname));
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
