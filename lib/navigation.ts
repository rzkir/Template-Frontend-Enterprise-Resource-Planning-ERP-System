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
import type { ModuleId } from "@/types/erp";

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

export const NAV_MODULES: NavModule[] = [
  {
    id: "dashboard",
    label: "Ikhtisar",
    icon: LayoutDashboard,
    href: "/dashboard",
    items: [
      { href: "/dashboard", label: "Dasbor eksekutif", description: "Ringkasan kondisi perusahaan.", icon: LayoutDashboard },
      { href: "/dashboard/analytics", label: "Analitik", description: "Tren pendapatan, biaya, dan kas.", icon: BarChart3 },
      { href: "/dashboard/activity", label: "Aktivitas", description: "Jejak aktivitas lintas departemen.", icon: ClipboardList },
    ],
  },
  {
    id: "hr",
    label: "Sumber daya manusia",
    icon: Users,
    href: "/hr/employees",
    items: [
      { href: "/hr/employees", label: "Karyawan", description: "Direktori dan data karyawan.", icon: Users },
      { href: "/hr/departments", label: "Departemen", description: "Struktur dan anggaran departemen.", icon: Building2 },
      { href: "/hr/attendance", label: "Kehadiran", description: "Absensi harian dan rekap.", icon: CalendarCheck },
      { href: "/hr/leave", label: "Cuti", description: "Pengajuan dan saldo cuti.", icon: CalendarCheck },
      { href: "/hr/payroll", label: "Penggajian", description: "Periode, komponen, dan slip gaji.", icon: HandCoins },
      { href: "/hr/performance", label: "Kinerja", description: "Sasaran dan penilaian.", icon: BarChart3 },
    ],
  },
  {
    id: "finance",
    label: "Keuangan",
    icon: Wallet,
    href: "/finance",
    items: [
      { href: "/finance", label: "Ikhtisar", description: "Posisi keuangan perusahaan.", icon: Wallet },
      { href: "/finance/accounts", label: "Bagan akun", description: "Kode dan saldo akun.", icon: Landmark },
      { href: "/finance/transactions", label: "Transaksi", description: "Pemasukan, pengeluaran, dan transfer.", icon: Receipt },
      { href: "/finance/invoices", label: "Tagihan", description: "Piutang dan utang usaha.", icon: FileText },
      { href: "/finance/expenses", label: "Biaya", description: "Klaim dan penggantian.", icon: HandCoins },
      { href: "/finance/budgets", label: "Anggaran", description: "Rencana dibanding realisasi.", icon: BarChart3 },
      { href: "/finance/reports", label: "Laporan keuangan", description: "Laba rugi, neraca, dan arus kas.", icon: FileText },
    ],
  },
  {
    id: "inventory",
    label: "Inventaris",
    icon: Package,
    href: "/inventory/products",
    items: [
      { href: "/inventory/products", label: "Produk", description: "Katalog, SKU, dan kategori.", icon: Package },
      { href: "/inventory/warehouses", label: "Gudang", description: "Lokasi penyimpanan.", icon: Warehouse },
      { href: "/inventory/stock", label: "Stok", description: "Saldo dan peringatan stok rendah.", icon: Boxes },
      { href: "/inventory/movements", label: "Pergerakan", description: "Masuk, keluar, dan transfer.", icon: Truck },
      { href: "/inventory/adjustments", label: "Penyesuaian", description: "Stok opname dan koreksi.", icon: ClipboardList },
    ],
  },
  {
    id: "procurement",
    label: "Pengadaan",
    icon: ShoppingCart,
    href: "/procurement/requests",
    items: [
      { href: "/procurement/requests", label: "Permintaan", description: "Permintaan pembelian internal.", icon: ClipboardList },
      { href: "/procurement/suppliers", label: "Pemasok", description: "Direktori pemasok.", icon: Building2 },
      { href: "/procurement/quotations", label: "Penawaran", description: "RFQ dan perbandingan harga.", icon: FileText },
      { href: "/procurement/orders", label: "Pesanan pembelian", description: "Purchase order dan status.", icon: ShoppingCart },
      { href: "/procurement/receipts", label: "Penerimaan barang", description: "Goods receipt.", icon: Truck },
    ],
  },
  {
    id: "sales",
    label: "Penjualan & CRM",
    icon: Briefcase,
    href: "/sales/customers",
    items: [
      { href: "/sales/customers", label: "Pelanggan", description: "Profil pelanggan.", icon: Users },
      { href: "/sales/leads", label: "Prospek", description: "Pipeline penjualan.", icon: Briefcase },
      { href: "/sales/quotations", label: "Penawaran", description: "Quotation ke pelanggan.", icon: FileText },
      { href: "/sales/orders", label: "Pesanan penjualan", description: "Order, pengiriman, dan pembayaran.", icon: ShoppingCart },
    ],
  },
  {
    id: "projects",
    label: "Proyek",
    icon: FolderKanban,
    href: "/projects",
    items: [
      { href: "/projects", label: "Daftar proyek", description: "Anggaran, progres, dan tim.", icon: FolderKanban },
    ],
  },
  {
    id: "assets",
    label: "Aset",
    icon: Landmark,
    href: "/assets",
    items: [
      { href: "/assets", label: "Registri aset", description: "Kondisi, lokasi, dan penyusutan.", icon: Landmark },
    ],
  },
  {
    id: "documents",
    label: "Dokumen",
    icon: FileText,
    href: "/documents",
    items: [
      { href: "/documents", label: "Repositori", description: "Berkas, kontrak, dan versi.", icon: FileText },
    ],
  },
  {
    id: "approvals",
    label: "Persetujuan",
    icon: BadgeCheck,
    href: "/approvals",
    items: [
      { href: "/approvals", label: "Kotak masuk", description: "Antrian persetujuan Anda.", icon: BadgeCheck },
      { href: "/approvals/history", label: "Riwayat", description: "Keputusan yang sudah selesai.", icon: ClipboardList },
    ],
  },
  {
    id: "reports",
    label: "Laporan",
    icon: BarChart3,
    href: "/reports",
    items: [
      { href: "/reports", label: "Pusat laporan", description: "Laporan bisnis dan ekspor.", icon: BarChart3 },
    ],
  },
  {
    id: "settings",
    label: "Pengaturan",
    icon: Settings,
    href: "/settings/company",
    items: [
      { href: "/settings/company", label: "Perusahaan", description: "Profil PT.", icon: Building2 },
      { href: "/settings/users", label: "Pengguna", description: "Akun dan status.", icon: Users },
      { href: "/settings/roles", label: "Peran", description: "Tanggung jawab setiap peran.", icon: BadgeCheck },
      { href: "/settings/permissions", label: "Hak akses", description: "Matriks izin RBAC.", icon: Settings },
      { href: "/settings/workflows", label: "Alur kerja", description: "Langkah persetujuan.", icon: ClipboardList },
      { href: "/settings/preferences", label: "Preferensi", description: "Tampilan, fiskal, dan notifikasi.", icon: Settings },
    ],
  },
];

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
