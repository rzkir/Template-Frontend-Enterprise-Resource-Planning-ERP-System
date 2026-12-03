import type { Action, ModuleId, PermissionMatrix, RoleId } from "@/types/erp";

export const ALL_ACTIONS: Action[] = [
  "view",
  "create",
  "update",
  "delete",
  "approve",
  "reject",
  "export",
  "manage",
];

export const MODULES: { id: ModuleId; label: string }[] = [
  { id: "dashboard", label: "Ikhtisar" },
  { id: "hr", label: "SDM" },
  { id: "finance", label: "Keuangan" },
  { id: "inventory", label: "Inventaris" },
  { id: "procurement", label: "Pengadaan" },
  { id: "sales", label: "Penjualan" },
  { id: "projects", label: "Proyek" },
  { id: "assets", label: "Aset" },
  { id: "documents", label: "Dokumen" },
  { id: "approvals", label: "Persetujuan" },
  { id: "reports", label: "Laporan" },
  { id: "settings", label: "Pengaturan" },
];

export const ACTION_LABEL: Record<Action, string> = {
  view: "Lihat",
  create: "Buat",
  update: "Ubah",
  delete: "Hapus",
  approve: "Setujui",
  reject: "Tolak",
  export: "Ekspor",
  manage: "Kelola",
};

export const ROLE_LABEL: Record<RoleId, string> = {
  super_admin: "Super Admin",
  director: "Direktur",
  manager: "Manajer",
  finance: "Keuangan",
  hr: "SDM",
  procurement: "Pengadaan",
  warehouse: "Gudang",
  sales: "Penjualan",
  employee: "Karyawan",
  auditor: "Auditor",
};

export const ROLE_SUMMARY: Record<RoleId, string> = {
  super_admin: "Mengelola seluruh konfigurasi, pengguna, dan modul.",
  director: "Memantau perusahaan dan memberi persetujuan tingkat akhir.",
  manager: "Mengelola departemen, proyek, dan persetujuan tim.",
  finance: "Mengelola transaksi, tagihan, biaya, dan anggaran.",
  hr: "Mengelola karyawan, kehadiran, cuti, dan penggajian.",
  procurement: "Mengelola permintaan, pemasok, dan pesanan pembelian.",
  warehouse: "Mengelola produk, stok, gudang, dan penerimaan.",
  sales: "Mengelola pelanggan, prospek, penawaran, dan pesanan.",
  employee: "Mengakses data pribadi, pengajuan, dan aktivitas sendiri.",
  auditor: "Memeriksa data secara baca tanpa mengubah transaksi.",
};

const viewExport: Action[] = ["view", "export"];
const operate: Action[] = ["view", "create", "update", "delete", "export"];
const review: Action[] = ["view", "approve", "reject", "export"];
const manage: Action[] = ALL_ACTIONS;

function grant(actions: Action[]) {
  return actions;
}

export const DEFAULT_PERMISSIONS: PermissionMatrix = {
  super_admin: Object.fromEntries(MODULES.map((item) => [item.id, manage])) as PermissionMatrix["super_admin"],
  director: {
    dashboard: review,
    hr: review,
    finance: review,
    inventory: review,
    procurement: review,
    sales: review,
    projects: review,
    assets: review,
    documents: viewExport,
    approvals: ["view", "approve", "reject", "export"],
    reports: viewExport,
    settings: ["view"],
  },
  manager: {
    dashboard: ["view"],
    hr: ["view", "create", "update", "approve", "reject", "export"],
    projects: operate,
    documents: ["view", "create"],
    approvals: ["view", "create", "approve", "reject"],
    reports: viewExport,
  },
  finance: {
    dashboard: ["view", "export"],
    finance: manage,
    procurement: ["view", "approve", "export"],
    approvals: ["view", "approve", "reject", "export"],
    reports: viewExport,
    documents: ["view", "create"],
  },
  hr: {
    dashboard: ["view"],
    hr: manage,
    approvals: ["view", "approve", "reject"],
    reports: viewExport,
    documents: ["view", "create", "update"],
    settings: ["view"],
  },
  procurement: {
    dashboard: ["view"],
    procurement: manage,
    inventory: ["view"],
    approvals: ["view", "create"],
    documents: ["view", "create"],
    reports: ["view", "export"],
  },
  warehouse: {
    dashboard: ["view"],
    inventory: manage,
    procurement: ["view", "update"],
    documents: ["view"],
  },
  sales: {
    dashboard: ["view"],
    sales: manage,
    finance: ["view"],
    documents: ["view", "create"],
    reports: ["view", "export"],
  },
  employee: {
    dashboard: ["view"],
    hr: ["view", "create"],
    approvals: ["view", "create"],
    documents: ["view"],
  },
  auditor: {
    dashboard: viewExport,
    hr: viewExport,
    finance: viewExport,
    inventory: viewExport,
    procurement: viewExport,
    sales: viewExport,
    projects: viewExport,
    assets: viewExport,
    documents: viewExport,
    approvals: viewExport,
    reports: viewExport,
    settings: ["view"],
  },
};

export function allows(
  matrix: PermissionMatrix,
  role: RoleId,
  module: ModuleId,
  action: Action,
) {
  if (role === "super_admin") return true;
  const actions = matrix[role]?.[module] ?? [];
  return actions.includes("manage") || actions.includes(action);
}

export { grant };
