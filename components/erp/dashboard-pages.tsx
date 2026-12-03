"use client";

import * as React from "react";
import Link from "next/link";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { exportCsv } from "@/lib/export";
import { formatDateTime, formatIdr, formatNumber, formatPercent } from "@/lib/format";
import { toast } from "@/components/ui/toast";
import { useWorkspace } from "@/context/workspace.context";
import { useSession } from "@/context/session.context";
import { useCache } from "@/hooks/cache";
import { IllustrativeNote, KpiCard, StatusBadge, controlClass, panelClass } from "@/components/erp/ui";
import { cn } from "@/lib/utils";

const chartConfig = {
  expenses: { label: "Pengeluaran", color: "#93c5fd" },
  revenue: { label: "Pendapatan", color: "#2563eb" },
} satisfies ChartConfig;

const series = {
  month: [
    { label: "Jan", expenses: 210, revenue: 280 },
    { label: "Feb", expenses: 160, revenue: 240 },
    { label: "Mar", expenses: 250, revenue: 310 },
    { label: "Apr", expenses: 180, revenue: 260 },
    { label: "Mei", expenses: 300, revenue: 340 },
    { label: "Jun", expenses: 220, revenue: 290 },
    { label: "Jul", expenses: 140, revenue: 230 },
    { label: "Agu", expenses: 210, revenue: 300 },
    { label: "Sep", expenses: 90, revenue: 180 },
    { label: "Okt", expenses: 260, revenue: 320 },
    { label: "Nov", expenses: 240, revenue: 360 },
    { label: "Des", expenses: 190, revenue: 270 },
  ],
  quarter: [
    { label: "Q1", expenses: 620, revenue: 830 },
    { label: "Q2", expenses: 700, revenue: 890 },
    { label: "Q3", expenses: 440, revenue: 710 },
    { label: "Q4", expenses: 690, revenue: 950 },
  ],
  year: [
    { label: "2024", expenses: 2100, revenue: 2600 },
    { label: "2025", expenses: 2340, revenue: 3010 },
    { label: "2026", expenses: 2450, revenue: 3380 },
  ],
};

const channels = [
  { name: "Shopee", share: 40, value: 5950, color: "#2563EB" },
  { name: "Tokopedia", share: 30, value: 4460, color: "#94A3B8" },
  { name: "TikTok Shop", share: 20, value: 2970, color: "#CBD5E1" },
  { name: "Offline", share: 10, value: 1487, color: "#E2E8F0" },
];

const heat = [1, 2, 3, 2, 4, 3, 1, 2, 4, 5, 3, 2, 1, 3, 4, 2, 5, 4, 3, 2, 2, 3, 4, 5, 3, 2, 1, 2];

const widgetOptions = [
  ["spotlight", "Kartu utama"],
  ["expenses", "Pengeluaran bulanan"],
  ["channels", "Saluran pesanan"],
  ["finance", "Keuangan"],
  ["operations", "Operasional"],
] as const;

export function DashboardPage() {
  const { data } = useWorkspace();
  const { session } = useSession();
  const [range, setRange] = React.useState<keyof typeof series>("month");
  const [department, setDepartment] = React.useState("all");
  const [loading, setLoading] = React.useState(false);
  const [storedWidgets, setStoredWidgets] = useCache("erp.widgets");
  const widgets = React.useMemo(() => {
    const fallback = widgetOptions.map(([id]) => id);
    if (!storedWidgets) return fallback;
    try {
      const parsed = JSON.parse(storedWidgets) as string[];
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }, [storedWidgets]);
  const [customize, setCustomize] = React.useState(false);

  const employees = data.employees.filter((item) => !item.deletedAt && (department === "all" || item.departmentId === department));
  const active = employees.filter((item) => item.employmentStatus === "active").length;
  const sales = data.salesOrders.reduce((sum, item) => sum + item.total, 0);
  const inventory = data.stock.reduce((sum, item) => sum + item.quantity * (data.products.find((product) => product.id === item.productId)?.cost ?? 0), 0);
  const income = data.transactions.filter((item) => item.kind === "income" && item.status === "posted").reduce((sum, item) => sum + item.amount, 0);
  const expense = data.transactions.filter((item) => item.kind === "expense" && item.status === "posted").reduce((sum, item) => sum + item.amount, 0);
  const cash = data.accounts.filter((item) => item.type === "asset" && item.code.startsWith("1-1")).reduce((sum, item) => sum + item.openingBalance, 0);
  const low = data.products.filter((product) => {
    const qty = data.stock.filter((item) => item.productId === product.id).reduce((sum, item) => sum + item.quantity, 0);
    return product.status === "active" && qty <= product.reorderPoint;
  });
  const pending = data.approvals.filter((item) => item.status === "pending");
  const show = (id: string) => widgets.includes(id);

  function refresh() {
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      toast.add({ title: "Data disegarkan", description: "Angka tetap berasal dari data prototipe.", type: "info" });
    }, 500);
  }

  function toggleWidget(id: string) {
    const next = widgets.includes(id) ? widgets.filter((item) => item !== id) : [...widgets, id];
    setStoredWidgets(JSON.stringify(next));
  }

  const periods = [
    ["month", "Bulanan"],
    ["quarter", "Kuartal"],
    ["year", "Tahunan"],
  ] as const;

  return (
    <div className="grid gap-4">
      {loading ? (
        <div className="grid gap-4 xl:grid-cols-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className={cn("h-40 animate-pulse rounded-2xl bg-[#F4F6F8]", index === 3 && "xl:col-span-2")} />
          ))}
        </div>
      ) : (
        <div className="grid items-start gap-4 xl:grid-cols-3">
          {show("spotlight") ? (
            <KpiCard label="Total penjualan" value={formatIdr(sales)} hint="04 Des 2025 – 31 Des 2026" trend="12,3%" action={<Link href="/sales/orders">Lihat detail</Link>} />
          ) : <div />}
          {show("spotlight") ? (
            <KpiCard label="Nilai persediaan" value={formatIdr(inventory)} hint="Perlu penyeimbangan stok" trend="1,2%" positive={false} action={<Link href="/inventory/stock">Lihat detail</Link>} />
          ) : <div />}
          {show("channels") ? (
            <article className={cn(panelClass, "p-5")}>
              <div className="flex items-start justify-between">
                <p className="text-[13px] text-slate-500">Total pesanan</p>
                <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[11px] font-medium text-emerald-600">↑ 12,3%</span>
              </div>
              <p className="mt-4 text-[32px] leading-none font-semibold tracking-tight text-slate-950 tabular-nums">{formatNumber(14867)}</p>
              <div className="mt-5 flex h-2.5 gap-1">
                {channels.map((item) => (
                  <div key={item.name} className="h-full rounded-full" style={{ width: `${item.share}%`, background: item.color }} />
                ))}
              </div>
              <ul className="mt-4 space-y-2.5">
                {channels.map((item) => (
                  <li key={item.name} className="flex items-center justify-between text-[13px]">
                    <span className="flex items-center gap-2 text-slate-600">
                      <span className="size-2 rounded-full" style={{ background: item.color }} />
                      {item.name}
                    </span>
                    <span className="tabular-nums text-slate-400">{formatNumber(item.value)} · {item.share}%</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="text-slate-400">Lacak saluran pesanan</span>
                <Link href="/sales/orders" className="font-medium text-[#2563EB]">Lihat detail</Link>
              </div>
            </article>
          ) : <div />}

          {show("expenses") ? (
            <article className={cn(panelClass, "p-5 xl:col-span-2")}>
              <div className="mb-2 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-medium text-slate-900">Pengeluaran bulanan</h2>
                  <p className="text-xs text-slate-400">Pantau ritme belanja operasional. Angka dalam jutaan rupiah.</p>
                </div>
                <div className="flex rounded-lg bg-[#F4F6F8] p-0.5">
                  {periods.map(([id, label]) => (
                    <button key={id} type="button" onClick={() => setRange(id)} className={cn("rounded-md px-2.5 py-1 text-xs", range === id ? "bg-white font-medium text-slate-900 shadow-sm" : "text-slate-500")}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full">
                <BarChart data={series[range]} barSize={22}>
                  <defs>
                    <linearGradient id="expenseBar" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7EB6FF" />
                      <stop offset="100%" stopColor="#D9E9FF" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="#EEF2F7" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "#94A3B8", fontSize: 12 }} />
                  <YAxis tickLine={false} axisLine={false} width={36} tick={{ fill: "#94A3B8", fontSize: 12 }} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="expenses" fill="url(#expenseBar)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </article>
          ) : <div className="xl:col-span-2" />}

          <article className={cn(panelClass, "p-5")}>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-slate-900">Frekuensi pesanan</h2>
              <select className="h-7 rounded-lg border border-[#E7EDF5] bg-white px-2 text-xs text-slate-500" aria-label="Rentang frekuensi" value={department} onChange={(event) => setDepartment(event.target.value)}>
                <option value="all">Minggu ini</option>
                {data.departments.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
            </div>
            <div className="mt-4 grid grid-cols-[36px_1fr] gap-2">
              <div className="grid grid-rows-4 text-[10px] text-slate-400">
                <span>18.00</span>
                <span>15.00</span>
                <span>12.00</span>
                <span>09.00</span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {heat.map((value, index) => (
                  <div key={index} className="aspect-square rounded-[5px]" style={{ background: `rgba(37, 99, 235, ${0.15 + value * 0.16})` }} title={`${value} pesanan`} />
                ))}
              </div>
            </div>
          </article>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <div className="relative">
          <Button type="button" variant="outline" size="sm" onClick={() => setCustomize((open) => !open)}>Sesuaikan</Button>
          {customize ? (
            <div className="absolute z-20 mt-1 w-52 rounded-xl bg-white p-2 shadow-lg ring-1 ring-slate-200">
              {widgetOptions.map(([id, label]) => (
                <label key={id} className="flex items-center gap-2 px-2 py-1 text-sm">
                  <input type="checkbox" checked={widgets.includes(id)} onChange={() => toggleWidget(id)} />
                  {label}
                </label>
              ))}
            </div>
          ) : null}
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => exportCsv("dasbor-sinar.csv", ["Indikator", "Nilai"], [["Penjualan", String(sales)], ["Persediaan", String(inventory)], ["Kas", String(cash)]])}>Ekspor</Button>
        <Button type="button" variant="outline" size="sm" onClick={refresh}>Segarkan</Button>
      </div>

      {show("finance") ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <KpiCard label="Pendapatan tercatat" value={formatIdr(income, true)} hint="Transaksi diposting" trend="8%" />
          <KpiCard label="Biaya tercatat" value={formatIdr(expense, true)} hint="Transaksi diposting" trend="3%" positive={false} />
          <KpiCard label="Laba bersih ilustratif" value={formatIdr(income - expense, true)} hint="Belum termasuk jurnal" positive={income - expense >= 0} trend="5%" />
          <KpiCard label="Kas dan bank" value={formatIdr(cash, true)} hint="Saldo awal akun" />
        </div>
      ) : null}
      {show("operations") ? (
        <div className="grid gap-4 xl:grid-cols-4">
          <article className={cn(panelClass, "p-5")}>
            <h2 className="text-sm font-medium">Karyawan</h2>
            <p className="mt-3 text-3xl font-semibold tabular-nums">{formatNumber(employees.length)}</p>
            <p className="mt-1 text-xs text-slate-400">{active} aktif · {employees.length - active} nonaktif{session ? ` · ${session.name}` : ""}</p>
          </article>
          <article className={cn(panelClass, "p-5")}>
            <h2 className="text-sm font-medium">Persetujuan</h2>
            <p className="mt-3 text-3xl font-semibold tabular-nums">{pending.length}</p>
            <Link href="/approvals" className="mt-3 inline-block text-xs font-medium text-[#2563EB]">Buka kotak masuk</Link>
          </article>
          <article className={cn(panelClass, "p-5")}>
            <h2 className="text-sm font-medium">Stok menipis</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {low.length === 0 ? <li className="text-slate-400">Tidak ada peringatan.</li> : null}
              {low.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-2">
                  <span>{item.name}</span>
                  <StatusBadge value="late" label="Rendah" />
                </li>
              ))}
            </ul>
          </article>
          <article className={cn(panelClass, "p-5")}>
            <h2 className="text-sm font-medium">Proyek berjalan</h2>
            <ul className="mt-3 space-y-3">
              {data.projects.filter((item) => item.status === "active").map((item) => (
                <li key={item.id}>
                  <div className="flex justify-between text-sm">
                    <Link href={`/projects/${item.id}`}>{item.name}</Link>
                    <span className="tabular-nums">{item.progress}%</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-slate-100">
                    <div className="h-1.5 rounded-full bg-[#93C5FD]" style={{ width: `${item.progress}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </article>
        </div>
      ) : null}
      <IllustrativeNote />
    </div>
  );
}

export function AnalyticsPage() {
  const { data } = useWorkspace();
  const income = data.transactions.filter((item) => item.kind === "income").reduce((sum, item) => sum + item.amount, 0);
  const expense = data.transactions.filter((item) => item.kind === "expense").reduce((sum, item) => sum + item.amount, 0);
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 md:grid-cols-3">
        <KpiCard label="Pendapatan" value={formatIdr(income)} hint="Semua status transaksi" />
        <KpiCard label="Pengeluaran" value={formatIdr(expense)} hint="Semua status transaksi" />
        <KpiCard label="Margin kasar ilustratif" value={formatPercent(income ? ((income - expense) / income) * 100 : 0)} hint="Bukan laporan audited" />
      </div>
      <article className={cn(panelClass, "p-4")}>
        <h2 className="mb-3 text-sm font-medium">Pendapatan dibanding pengeluaran</h2>
        <ChartContainer config={chartConfig} className="aspect-auto h-[280px] w-full">
          <BarChart data={series.month}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} width={32} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[6, 6, 0, 0]} />
            <Bar dataKey="expenses" fill="var(--color-expenses)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </article>
      <IllustrativeNote>Grafik analitik memakai seri ilustratif. Transaksi prototipe tidak cukup untuk menyusun laporan manajemen.</IllustrativeNote>
    </div>
  );
}

export function ActivityPage() {
  const { data } = useWorkspace();
  const [module, setModule] = React.useState("all");
  const rows = data.activities.filter((item) => module === "all" || item.module === module);
  const modules = [...new Set(data.activities.map((item) => item.module))];
  return (
    <div className="grid gap-3">
      <select className={cn(controlClass, "w-auto")} aria-label="Filter modul" value={module} onChange={(event) => setModule(event.target.value)}>
        <option value="all">Semua modul</option>
        {modules.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
      <ol className={cn(panelClass, "divide-y divide-border")}>
        {rows.map((item) => (
          <li key={item.id} className="grid gap-1 px-4 py-3 text-sm md:grid-cols-[180px_1fr_180px]">
            <span className="font-medium">{item.actor}</span>
            <span>
              {item.action} · {item.target}
              <span className="mt-0.5 block text-muted-foreground">{item.description}</span>
            </span>
            <span className="text-xs text-muted-foreground md:text-right">
              {item.module}
              <span className="mt-0.5 block">{formatDateTime(item.at)}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
