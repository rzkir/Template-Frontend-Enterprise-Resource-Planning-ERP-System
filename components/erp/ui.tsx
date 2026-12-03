"use client";

import * as React from "react";
import { AlertCircle, Inbox, ShieldOff } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { cn } from "@/lib/utils";

export const panelClass =
  "rounded-2xl border border-[#E7EDF5] bg-white text-card-foreground shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-white/10 dark:bg-card";

export const controlClass =
  "h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50";

const tones = {
  success: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  warning: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  danger: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  info: "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  neutral: "bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300",
} as const;

const labels: Record<string, { label: string; tone: keyof typeof tones }> = {
  active: { label: "Aktif", tone: "success" },
  inactive: { label: "Nonaktif", tone: "neutral" },
  terminated: { label: "Berakhir", tone: "danger" },
  permanent: { label: "Tetap", tone: "info" },
  contract: { label: "Kontrak", tone: "warning" },
  internship: { label: "Magang", tone: "neutral" },
  draft: { label: "Draf", tone: "neutral" },
  pending: { label: "Menunggu", tone: "warning" },
  approved: { label: "Disetujui", tone: "success" },
  rejected: { label: "Ditolak", tone: "danger" },
  revision: { label: "Revisi", tone: "warning" },
  cancelled: { label: "Dibatalkan", tone: "neutral" },
  paid: { label: "Lunas", tone: "success" },
  partial: { label: "Sebagian", tone: "warning" },
  overdue: { label: "Jatuh tempo", tone: "danger" },
  sent: { label: "Terkirim", tone: "info" },
  posted: { label: "Diposting", tone: "success" },
  void: { label: "Batal", tone: "neutral" },
  present: { label: "Hadir", tone: "success" },
  late: { label: "Terlambat", tone: "warning" },
  absent: { label: "Absen", tone: "danger" },
  leave: { label: "Cuti", tone: "info" },
  early: { label: "Pulang awal", tone: "warning" },
  in_transit: { label: "Dalam perjalanan", tone: "info" },
  completed: { label: "Selesai", tone: "success" },
  received: { label: "Diterima", tone: "success" },
  open: { label: "Terbuka", tone: "info" },
  selected: { label: "Dipilih", tone: "success" },
  processed: { label: "Diproses", tone: "info" },
  invited: { label: "Diundang", tone: "info" },
  disabled: { label: "Nonaktif", tone: "neutral" },
  planned: { label: "Direncanakan", tone: "neutral" },
  on_hold: { label: "Ditahan", tone: "warning" },
  available: { label: "Tersedia", tone: "success" },
  assigned: { label: "Dipakai", tone: "info" },
  maintenance: { label: "Perawatan", tone: "warning" },
  retired: { label: "Pensiun", tone: "neutral" },
  disposed: { label: "Dilepas", tone: "danger" },
  good: { label: "Baik", tone: "success" },
  fair: { label: "Cukup", tone: "warning" },
  poor: { label: "Buruk", tone: "danger" },
  new: { label: "Prospek baru", tone: "info" },
  contacted: { label: "Dihubungi", tone: "info" },
  qualified: { label: "Terkualifikasi", tone: "info" },
  proposal: { label: "Proposal", tone: "warning" },
  negotiation: { label: "Negosiasi", tone: "warning" },
  won: { label: "Menang", tone: "success" },
  lost: { label: "Kalah", tone: "danger" },
  confirmed: { label: "Dikonfirmasi", tone: "info" },
  prepared: { label: "Disiapkan", tone: "warning" },
  delivered: { label: "Terkirim", tone: "success" },
  invoiced: { label: "Ditagihkan", tone: "info" },
  returned: { label: "Retur", tone: "warning" },
  accepted: { label: "Diterima", tone: "success" },
  submitted: { label: "Diajukan", tone: "info" },
  income: { label: "Pemasukan", tone: "success" },
  expense: { label: "Pengeluaran", tone: "danger" },
  transfer: { label: "Transfer", tone: "info" },
  in: { label: "Stok masuk", tone: "success" },
  out: { label: "Stok keluar", tone: "warning" },
  adjustment: { label: "Penyesuaian", tone: "warning" },
  return: { label: "Retur", tone: "info" },
  annual: { label: "Tahunan", tone: "info" },
  sick: { label: "Sakit", tone: "warning" },
  special: { label: "Khusus", tone: "neutral" },
  receivable: { label: "Piutang", tone: "info" },
  payable: { label: "Utang", tone: "warning" },
  asset: { label: "Aset", tone: "info" },
  liability: { label: "Liabilitas", tone: "warning" },
  equity: { label: "Ekuitas", tone: "neutral" },
  closed: { label: "Ditutup", tone: "neutral" },
  todo: { label: "Belum mulai", tone: "neutral" },
  in_progress: { label: "Berjalan", tone: "info" },
  in_review: { label: "Ditinjau", tone: "warning" },
};

export function StatusBadge({ value, label }: { value: string; label?: string }) {
  const known = labels[value];
  const tone = known?.tone ?? "neutral";
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium", tones[tone])}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {label ?? known?.label ?? value}
    </span>
  );
}

export function Trend({ value, positive }: { value: string; positive?: boolean }) {
  const up = positive ?? !value.trim().startsWith("-");
  return (
    <span className={cn("rounded-full px-1.5 py-0.5 text-[11px] font-medium", up ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600")}>
      {up ? "↑" : "↓"} {value.replace("-", "")}
    </span>
  );
}

export function IllustrativeNote({ children }: { children?: React.ReactNode }) {
  return (
    <p className="text-xs text-muted-foreground">
      {children ?? "Angka pada prototipe ini ilustratif dan belum menjadi jurnal atau laporan keuangan yang divalidasi."}
    </p>
  );
}

export function AccessDenied() {
  return (
    <Empty className={cn(panelClass, "min-h-72 border-0")}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ShieldOff />
        </EmptyMedia>
        <EmptyTitle>Akses tidak tersedia</EmptyTitle>
        <EmptyDescription>Peran Anda tidak memiliki izin untuk membuka bagian ini. Backend tetap wajib menolak permintaan yang tidak sah.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <Alert variant="destructive" className="bg-card">
      <AlertCircle />
      <AlertTitle>Data tidak dapat dimuat</AlertTitle>
      <AlertDescription>Terjadi gangguan saat menyiapkan data prototipe. Periksa koneksi, lalu coba lagi.</AlertDescription>
      <div className="col-span-full mt-2">
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          Coba lagi
        </Button>
      </div>
    </Alert>
  );
}

export function EmptyBlock({ title, description }: { title: string; description: string }) {
  return (
    <Empty className="min-h-56 border-0">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Inbox />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

export function Field({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5 text-[13px] font-medium">
      <span>
        {label}
        {required ? <span className="text-rose-600"> *</span> : null}
      </span>
      {children}
      {error ? <span className="text-xs font-normal text-rose-600">{error}</span> : null}
    </label>
  );
}

export function KpiCard({
  label,
  value,
  hint,
  trend,
  positive,
  action,
}: {
  label: string;
  value: string;
  hint?: string;
  trend?: string;
  positive?: boolean;
  action?: React.ReactNode;
}) {
  return (
    <article className={cn(panelClass, "flex min-h-[148px] flex-col justify-between p-5")}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] text-slate-500">{label}</p>
        {trend ? <Trend value={trend} positive={positive} /> : null}
      </div>
      <p className="mt-4 text-[32px] leading-none font-semibold tracking-tight text-slate-950 tabular-nums dark:text-white">{value}</p>
      <div className="mt-5 flex items-center justify-between gap-3 text-xs text-slate-400">
        <span>{hint}</span>
        {action ? <span className="font-medium text-[#2563EB]">{action}</span> : null}
      </div>
    </article>
  );
}
