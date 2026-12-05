"use client";

import * as React from "react";
import { ArrowDownLeft, ArrowUpRight, CalendarDays, CircleAlert, Download, Plus, ReceiptText, Search, TrendingUp, Wallet, Landmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { formatDate, formatIdr, formatPercent } from "@/lib/format";
import { useSession } from "@/context/session.context";
import { useWorkspace } from "@/context/workspace.context";
import { useOpen } from "@/hooks/service";
import { useLabels } from "@/components/erp/labels";
import { MetricCard } from "@/components/helper/card.helper";
import { CashFlowChart } from "@/components/helper/charts.helper";
import { DataTable } from "@/components/helper/table.helper";
import { FinanceTransactionDialog } from "@/components/dialog/finance.dialog";
import { Field, IllustrativeNote, StatusBadge, controlClass, panelClass } from "@/components/erp/ui";
import { cn } from "@/lib/utils";

const monthNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const subscribeToday = () => () => {};
let cachedToday: Date | null = null;

function readToday() {
  cachedToday ??= new Date();
  return cachedToday;
}

function monthChange(current: number, previous: number) {
  if (!previous) return null;
  const percent = ((current - previous) / Math.abs(previous)) * 100;
  return `${percent.toLocaleString("id-ID", { maximumFractionDigits: 1, signDisplay: "exceptZero" })}%`;
}

export function FinanceHomePage() {
  const { session } = useSession();
  const { data, can } = useWorkspace();
  const [extra, setExtra] = React.useState<FinanceTransaction[]>([]);
  const [kind, setKind] = React.useState<"all" | "income" | "expense">("all");
  const [query, setQuery] = React.useState("");
  const [showAll, setShowAll] = React.useState(false);
  const { current, open, close, setOpen } = useOpen<"transaction">();
  const today = React.useSyncExternalStore(subscribeToday, readToday, () => null);

  const transactions = React.useMemo(() => [...extra, ...data.transactions], [extra, data.transactions]);
  const posted = transactions.filter((item) => item.status === "posted");
  const income = posted.filter((item) => item.kind === "income").reduce((sum, item) => sum + item.amount, 0);
  const expense = posted.filter((item) => item.kind === "expense").reduce((sum, item) => sum + item.amount, 0);
  const cash = data.accounts.filter((item) => item.code.startsWith("1-1")).reduce((sum, item) => sum + item.openingBalance, 0);
  const openInvoices = data.invoices.filter((item) => item.total > item.paid);
  const receivableRows = openInvoices.filter((item) => item.kind === "receivable");
  const payableRows = openInvoices.filter((item) => item.kind === "payable");
  const receivable = receivableRows.reduce((sum, item) => sum + (item.total - item.paid), 0);
  const payable = payableRows.reduce((sum, item) => sum + (item.total - item.paid), 0);
  const position = receivable + payable;
  const dueSoon = today
    ? openInvoices.filter((item) => {
        const days = (new Date(item.dueDate).getTime() - today.getTime()) / 86_400_000;
        return days <= 7;
      }).length
    : 0;

  const months = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(2026, index, 1);
    const key = `${date.getFullYear()}-${index}`;
    const rows = posted.filter((item) => {
      const value = new Date(item.date);
      return value.getFullYear() === 2026 && value.getMonth() === index;
    });
    return {
      key,
      month: monthNames[index],
      income: rows.filter((item) => item.kind === "income").reduce((sum, item) => sum + item.amount, 0),
      expense: rows.filter((item) => item.kind === "expense").reduce((sum, item) => sum + item.amount, 0),
    };
  });
  const latest = [...months].reverse().find((item) => item.income || item.expense) ?? months[months.length - 1];
  const previous = months[monthNames.indexOf(latest.month) - 1];
  const budgets = data.budgets.filter((item) => item.status === "active");
  const filtered = posted.filter((item) => {
    const matchesKind = kind === "all" || item.kind === kind;
    const text = `${item.number} ${item.description} ${item.category} ${item.method}`.toLowerCase();
    return matchesKind && text.includes(query.trim().toLowerCase());
  });
  const visible = showAll || query ? filtered : filtered.slice(0, 5);

  function exportTransactions() {
    const escape = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
    const lines = [
      ["Nomor", "Uraian", "Kategori", "Tanggal", "Metode", "Jenis", "Nilai"].map(escape).join(","),
      ...filtered.map((item) => [item.number, item.description, item.category, formatDate(item.date), item.method, item.kind, item.amount].map(escape).join(",")),
    ];
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "transaksi-keuangan.csv";
    link.click();
    URL.revokeObjectURL(url);
    toast.add({ title: "Laporan transaksi berhasil diunduh", type: "success" });
  }

  return (
    <div>
      <section id="ringkasan" className="scroll-mt-28">
        <div className="mb-7 flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-medium text-primary">
              <CalendarDays className="size-3.5" />
              <span>
                {today
                  ? new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(today)
                  : "\u00a0"}
              </span>
            </div>
            <h1 className="text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-[2.15rem]">Ringkasan keuangan</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              Selamat datang, {session?.name.split(" ")[0] ?? "tim keuangan"}. Berikut kondisi keuangan perusahaan hari ini.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button type="button" variant="outline" onClick={exportTransactions} className="h-10 rounded-xl px-4 shadow-none">
              <Download className="size-4" /> Ekspor
            </Button>
            {can("finance", "create") ? (
              <Button type="button" onClick={() => open("transaction")} className="h-10 rounded-xl px-4 shadow-sm">
                <Plus className="size-4" /> Transaksi baru
              </Button>
            ) : null}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="Saldo kas & bank" value={formatIdr(cash, true)} caption="Saldo awal akun kas" icon={Landmark} featured />
          <MetricCard label="Pendapatan" value={formatIdr(income, true)} change={monthChange(latest.income, previous?.income ?? 0)} caption="dari bulan lalu" icon={ArrowDownLeft} />
          <MetricCard label="Pengeluaran" value={formatIdr(expense, true)} change={monthChange(latest.expense, previous?.expense ?? 0)} caption="dari bulan lalu" icon={ArrowUpRight} negative />
          <MetricCard label="Laba bersih" value={formatIdr(income - expense, true)} caption={income ? `margin ${formatPercent(((income - expense) / income) * 100)}` : "Belum ada pendapatan"} icon={Wallet} />
        </div>
      </section>

      <div className="mt-5 grid items-stretch gap-5 xl:grid-cols-12">
        <CashFlowChart data={months} />
        <section id="posisi" className="flex scroll-mt-28 flex-col rounded-2xl border border-border/80 bg-card p-5 shadow-xs sm:p-6 xl:col-span-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold tracking-[-0.02em]">Posisi keuangan</h2>
              <p className="mt-1 text-sm text-muted-foreground">Piutang dan utang terbuka</p>
            </div>
            <div className="grid size-9 place-items-center rounded-xl bg-accent text-primary">
              <ReceiptText className="size-4" />
            </div>
          </div>
          <div className="mt-6 space-y-5">
            <div>
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Piutang usaha</p>
                  <p className="mt-1.5 text-xl font-semibold tracking-[-0.03em] tabular-nums">{formatIdr(receivable, true)}</p>
                </div>
                <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-primary">{receivableRows.length} faktur</span>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${position ? (receivable / position) * 100 : 0}%` }} />
              </div>
            </div>
            <div className="border-t border-border pt-5">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Utang usaha</p>
                  <p className="mt-1.5 text-xl font-semibold tracking-[-0.03em] tabular-nums">{formatIdr(payable, true)}</p>
                </div>
                <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">{payableRows.length} faktur</span>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-chart-2" style={{ width: `${position ? (payable / position) * 100 : 0}%` }} />
              </div>
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between rounded-xl bg-muted/65 px-4 py-3.5">
            <span className="text-xs font-medium text-muted-foreground">Selisih bersih</span>
            <span className="text-sm font-semibold text-primary tabular-nums">{receivable - payable >= 0 ? "+" : ""}{formatIdr(receivable - payable, true)}</span>
          </div>
          <div className="mt-auto flex gap-3 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3.5 xl:mt-5">
            <CircleAlert className="mt-0.5 size-4 shrink-0 text-amber-600" />
            <div>
              <p className="text-xs font-semibold">Perlu perhatian</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {dueSoon} faktur jatuh tempo dalam 7 hari ke depan atau sudah lewat.
              </p>
            </div>
          </div>
        </section>
      </div>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-12">
        <section id="transaksi" className="min-w-0 scroll-mt-28 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs xl:col-span-8">
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h2 className="text-base font-semibold tracking-[-0.02em]">Transaksi terbaru</h2>
              <p className="mt-1 text-sm text-muted-foreground">Aktivitas keuangan yang sudah diposting</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari transaksi..." aria-label="Cari transaksi" className="h-8 w-44 rounded-xl pl-8 shadow-none" />
              </div>
              <div className="inline-flex self-start rounded-xl bg-muted p-1" role="group" aria-label="Filter transaksi">
                {([
                  ["all", "Semua"],
                  ["income", "Masuk"],
                  ["expense", "Keluar"],
                ] as const).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={kind === value}
                    onClick={() => setKind(value)}
                    className={cn("h-8 rounded-lg px-3 text-xs font-medium transition-all", kind === value ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-155 table-fixed border-collapse text-left text-sm">
              <thead>
                <tr className="border-y border-border bg-muted/45 text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  <th className="px-6 py-3">Uraian</th>
                  <th className="w-28 px-4 py-3">Tanggal</th>
                  <th className="w-32 px-4 py-3">Metode</th>
                  <th className="w-40 px-6 py-3 text-right">Nilai</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visible.map((item) => (
                  <tr key={item.id} className="transition-colors hover:bg-muted/35">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={cn("grid size-9 shrink-0 place-items-center rounded-xl", item.kind === "income" ? "bg-accent text-primary" : "bg-muted text-muted-foreground")}>
                          {item.kind === "income" ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-64 truncate font-medium">{item.description}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{item.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-muted-foreground">{formatDate(item.date)}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-muted-foreground">{item.method}</td>
                    <td className={cn("px-6 py-4 text-right font-semibold whitespace-nowrap tabular-nums", item.kind === "income" ? "text-primary" : "text-foreground")}>
                      {item.kind === "income" ? "+" : item.kind === "expense" ? "−" : ""}
                      {formatIdr(item.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {visible.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <Search className="mx-auto size-5 text-muted-foreground" />
                <p className="mt-3 text-sm font-medium">Transaksi tidak ditemukan</p>
                <p className="mt-1 text-xs text-muted-foreground">Coba kata kunci atau filter yang berbeda.</p>
              </div>
            ) : null}
          </div>
          <div className="flex items-center justify-between border-t border-border bg-muted/25 px-5 py-3 sm:px-6">
            <span className="text-xs text-muted-foreground">{filtered.length} transaksi ditemukan</span>
            <button type="button" onClick={() => setShowAll((current) => !current)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
              {showAll ? "Tampilkan lebih sedikit" : "Lihat semua transaksi"}
              <ArrowUpRight className={cn("size-3.5 transition-transform", showAll && "rotate-90")} />
            </button>
          </div>
        </section>

        <section id="anggaran" className="scroll-mt-28 rounded-2xl border border-border/80 bg-card p-5 shadow-xs sm:p-6 xl:col-span-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold tracking-[-0.02em]">Realisasi anggaran</h2>
              <p className="mt-1 text-sm text-muted-foreground">Anggaran yang masih aktif</p>
            </div>
            <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">{budgets.length} aktif</span>
          </div>
          <div className="mt-6 space-y-6">
            {budgets.map((budget) => {
              const percent = budget.planned ? Math.round((budget.actual / budget.planned) * 100) : 0;
              return (
                <div key={budget.id}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium">{budget.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{budget.owner}</p>
                    </div>
                    <span className={cn("text-sm font-semibold tabular-nums", percent >= 80 ? "text-amber-600" : "text-foreground")}>{percent}%</span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                    <div className={cn("h-full rounded-full", percent >= 80 ? "bg-amber-500" : "bg-primary")} style={{ width: `${Math.min(percent, 100)}%` }} />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground tabular-nums">
                    {formatIdr(budget.actual, true)} <span className="text-border">/</span> {formatIdr(budget.planned, true)}
                  </p>
                </div>
              );
            })}
          </div>
          <div className="mt-6 flex items-center gap-3 border-t border-border pt-5">
            <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-primary">
              <TrendingUp className="size-4" />
            </div>
            <p className="text-xs leading-5 text-muted-foreground">
              Rata-rata serapan{" "}
              <span className="font-semibold text-foreground">
                {budgets.length ? formatPercent(budgets.reduce((sum, item) => sum + (item.planned ? item.actual / item.planned : 0), 0) / budgets.length * 100) : "0%"}
              </span>
            </p>
          </div>
        </section>
      </div>

      <FinanceTransactionDialog
        open={current === "transaction"}
        onOpenChange={(next) => setOpen("transaction", next)}
        onSubmit={(input) => {
          const item: FinanceTransaction = {
            id: `tx_local_${extra.length + 1}`,
            number: `TRX-2026-${String(transactions.length + 122).padStart(3, "0")}`,
            date: new Date().toISOString().slice(0, 10),
            status: "posted",
            ...input,
          };
          setExtra((current) => [item, ...current]);
          setKind("all");
          setQuery("");
          close("transaction");
          toast.add({ title: "Transaksi baru berhasil ditambahkan", description: `${item.description} · ${formatIdr(item.amount)}`, type: "success" });
        }}
      />
    </div>
  );
}

export function AccountsPage() {
  const { data } = useWorkspace();
  return (
    <div className="grid gap-3">
      <IllustrativeNote />
      <DataTable
        rows={data.accounts}
        getRowId={(row) => row.id}
        getSearchText={(row) => `${row.code} ${row.name} ${row.category}`}
        filters={[{ id: "type", label: "Jenis", value: (row) => row.type, options: ["asset", "liability", "equity", "income", "expense"].map((value) => ({ value, label: value })) }]}
        columns={[
          { id: "code", header: "Kode", sortable: true, sortValue: (row) => row.code, cell: (row) => row.code },
          { id: "name", header: "Nama", cell: (row) => row.name },
          { id: "cat", header: "Kategori", cell: (row) => row.category },
          { id: "type", header: "Jenis", cell: (row) => <StatusBadge value={row.type} /> },
          { id: "parent", header: "Induk", cell: (row) => row.parentCode ?? "—" },
          { id: "open", header: "Saldo awal", align: "right", sortValue: (row) => row.openingBalance, exportValue: (row) => String(row.openingBalance), cell: (row) => formatIdr(row.openingBalance) },
          { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
        ]}
      />
    </div>
  );
}

export function TransactionsPage() {
  const { data } = useWorkspace();
  return (
    <DataTable
      rows={data.transactions}
      getRowId={(row) => row.id}
      getSearchText={(row) => `${row.number} ${row.description} ${row.category}`}
      filters={[{ id: "kind", label: "Jenis", value: (row) => row.kind, options: [{ value: "income", label: "Pemasukan" }, { value: "expense", label: "Pengeluaran" }, { value: "transfer", label: "Transfer" }] }]}
      columns={[
        { id: "no", header: "Nomor", cell: (row) => row.number },
        { id: "date", header: "Tanggal", sortable: true, sortValue: (row) => row.date, cell: (row) => formatDate(row.date) },
        { id: "kind", header: "Jenis", cell: (row) => <StatusBadge value={row.kind} /> },
        { id: "cat", header: "Kategori", cell: (row) => row.category },
        { id: "method", header: "Metode", cell: (row) => row.method },
        { id: "desc", header: "Uraian", cell: (row) => row.description },
        { id: "file", header: "Lampiran", cell: (row) => row.attachment ?? "—" },
        { id: "amount", header: "Nilai", align: "right", sortValue: (row) => row.amount, exportValue: (row) => String(row.amount), cell: (row) => formatIdr(row.amount) },
        { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
      ]}
    />
  );
}

export function InvoicesPage() {
  const { data, can, recordPayment } = useWorkspace();
  const [target, setTarget] = React.useState<(typeof data.invoices)[number] | null>(null);
  const { current, open, close } = useOpen<"invoice">();
  const [amount, setAmount] = React.useState("");
  return (
    <div className="grid gap-3">
      <DataTable
        rows={data.invoices}
        getRowId={(row) => row.id}
        onRowClick={(row) => { setTarget(row); open("invoice"); }}
        getSearchText={(row) => `${row.number} ${row.party}`}
        filters={[
          { id: "kind", label: "Jenis", value: (row) => row.kind, options: [{ value: "receivable", label: "Piutang" }, { value: "payable", label: "Utang" }] },
          { id: "status", label: "Status", value: (row) => row.status, options: [{ value: "partial", label: "Sebagian" }, { value: "paid", label: "Lunas" }, { value: "overdue", label: "Jatuh tempo" }, { value: "sent", label: "Terkirim" }] },
        ]}
        columns={[
          { id: "no", header: "Nomor", cell: (row) => row.number },
          { id: "party", header: "Pihak", cell: (row) => row.party },
          { id: "kind", header: "Jenis", cell: (row) => <StatusBadge value={row.kind} /> },
          { id: "due", header: "Jatuh tempo", sortable: true, sortValue: (row) => row.dueDate, cell: (row) => formatDate(row.dueDate) },
          { id: "total", header: "Total", align: "right", sortValue: (row) => row.total, exportValue: (row) => String(row.total), cell: (row) => formatIdr(row.total) },
          { id: "open", header: "Sisa", align: "right", sortValue: (row) => row.total - row.paid, exportValue: (row) => String(row.total - row.paid), cell: (row) => formatIdr(row.total - row.paid) },
          { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
        ]}
      />
      <Sheet open={current === "invoice"} onOpenChange={(next) => { if (!next) { close("invoice"); setTarget(null); } }}>
        <SheetContent>
          <SheetHeader><SheetTitle>{target?.number}</SheetTitle></SheetHeader>
          {target ? (
            <form
              className="grid gap-3 px-4"
              onSubmit={(event) => {
                event.preventDefault();
                if (!can("finance", "update")) return;
                recordPayment(target.id, Number(amount));
                setAmount("");
                close("invoice");
                setTarget(null);
              }}
            >
              <p className="text-sm">{target.party}</p>
              <p className="text-sm">Sisa {formatIdr(target.total - target.paid)}</p>
              <Field label="Nominal pembayaran" required>
                <Input type="number" min={1} value={amount} onChange={(event) => setAmount(event.target.value)} required />
              </Field>
              <Button type="submit" disabled={!can("finance", "update")}>Catat pembayaran</Button>
              <IllustrativeNote />
            </form>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function ExpensesPage() {
  const { session } = useSession();
  const { data, can, saveExpense, payExpense } = useWorkspace();
  const labels = useLabels();
  const { current, open, close, setOpen } = useOpen<"expense">();
  return (
    <div className="grid gap-3">
      {can("finance", "create") || can("hr", "create") ? <div><Button type="button" onClick={() => open("expense")}>Buat klaim</Button></div> : null}
      <DataTable
        rows={session?.role === "employee" ? data.expenses.filter((item) => item.employeeId === session.employeeId) : data.expenses}
        getRowId={(row) => row.id}
        getSearchText={(row) => `${row.number} ${row.description} ${labels.person(row.employeeId)}`}
        filters={[{ id: "status", label: "Status", value: (row) => row.status, options: ["pending", "approved", "paid", "rejected", "revision"].map((value) => ({ value, label: value })) }]}
        columns={[
          { id: "no", header: "Nomor", cell: (row) => row.number },
          { id: "who", header: "Pengaju", cell: (row) => labels.person(row.employeeId) },
          { id: "cat", header: "Kategori", cell: (row) => row.category },
          { id: "dept", header: "Departemen", cell: (row) => labels.dept(row.departmentId) },
          { id: "date", header: "Tanggal", cell: (row) => formatDate(row.date) },
          { id: "amount", header: "Nilai", align: "right", sortValue: (row) => row.amount, exportValue: (row) => String(row.amount), cell: (row) => formatIdr(row.amount) },
          { id: "file", header: "Struk", cell: (row) => row.receipt ?? "—" },
          { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
          { id: "act", header: "", cell: (row) => row.status === "approved" && can("finance", "update") ? <Button type="button" size="sm" variant="outline" onClick={() => payExpense(row.id)}>Bayar</Button> : null },
        ]}
      />
      <Sheet open={current === "expense"} onOpenChange={(next) => setOpen("expense", next)}>
        <SheetContent>
          <SheetHeader><SheetTitle>Klaim biaya</SheetTitle></SheetHeader>
          <form
            className="grid gap-3 px-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (!session?.employeeId) return;
              const formData = new FormData(event.currentTarget);
              const file = formData.get("file");
              saveExpense({
                employeeId: session.employeeId,
                category: String(formData.get("category")),
                departmentId: String(formData.get("department")),
                date: String(formData.get("date")),
                amount: Number(formData.get("amount")),
                description: String(formData.get("description")),
                receipt: file instanceof File && file.name ? file.name : undefined,
              });
              close("expense");
            }}
          >
            <Field label="Kategori" required><Input name="category" required defaultValue="Transport" /></Field>
            <Field label="Departemen" required>
              <select name="department" className={controlClass} defaultValue={data.departments[0]?.id}>
                {data.departments.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </Field>
            <Field label="Tanggal" required><Input type="date" name="date" required defaultValue="2026-12-04" /></Field>
            <Field label="Nilai" required><Input type="number" name="amount" min={1} required /></Field>
            <Field label="Uraian" required><Textarea name="description" required /></Field>
            <Field label="Struk"><Input type="file" name="file" /></Field>
            <Button type="submit">Ajukan</Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function BudgetsPage() {
  const { data } = useWorkspace();
  return (
    <DataTable
      rows={data.budgets}
      getRowId={(row) => row.id}
      getSearchText={(row) => `${row.name} ${row.owner}`}
      columns={[
        { id: "name", header: "Anggaran", cell: (row) => row.name },
        { id: "scope", header: "Cakupan", cell: (row) => row.scope === "annual" ? "Tahunan" : row.scope === "department" ? "Departemen" : "Proyek" },
        { id: "owner", header: "Pemilik", cell: (row) => row.owner },
        { id: "plan", header: "Rencana", align: "right", sortValue: (row) => row.planned, exportValue: (row) => String(row.planned), cell: (row) => formatIdr(row.planned) },
        { id: "actual", header: "Realisasi", align: "right", sortValue: (row) => row.actual, exportValue: (row) => String(row.actual), cell: (row) => formatIdr(row.actual) },
        { id: "use", header: "Serapan", align: "right", sortValue: (row) => row.actual / row.planned, cell: (row) => formatPercent((row.actual / row.planned) * 100) },
        { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
      ]}
    />
  );
}

export function FinanceReportsPage() {
  const { data } = useWorkspace();
  const income = data.transactions.filter((item) => item.kind === "income").reduce((sum, item) => sum + item.amount, 0);
  const expense = data.transactions.filter((item) => item.kind === "expense").reduce((sum, item) => sum + item.amount, 0);
  const sections = [
    ["Laba rugi", [["Pendapatan tercatat", income], ["Beban tercatat", expense], ["Laba", income - expense]]],
    ["Neraca ilustratif", data.accounts.filter((item) => ["asset", "liability", "equity"].includes(item.type)).map((item) => [item.name, item.openingBalance] as [string, number])],
    ["Arus kas", data.transactions.map((item) => [`${item.kind} · ${item.description}`, item.kind === "expense" ? -item.amount : item.amount] as [string, number])],
  ] as const;
  return (
    <div className="grid gap-4">
      <IllustrativeNote>Laporan berikut disusun dari data prototipe dan saldo awal. Jurnal, neraca saldo, dan umur piutang produksi harus dihitung di backend.</IllustrativeNote>
      {sections.map(([title, rows]) => (
        <article key={title} className={cn(panelClass, "p-4")}>
          <h2 className="mb-2 text-sm font-medium">{title}</h2>
          <ul className="divide-y divide-border text-sm">
            {rows.map(([label, value]) => (
              <li key={label} className="flex justify-between py-2"><span>{label}</span><span className="tabular-nums">{formatIdr(value)}</span></li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}
