"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { formatDate, formatIdr, formatPercent } from "@/lib/format";
import { useSession } from "@/context/session.context";
import { useWorkspace } from "@/context/workspace.context";
import { useLabels } from "@/components/erp/labels";
import { DataTable } from "@/components/helper/table.helper";
import { Field, IllustrativeNote, KpiCard, StatusBadge, controlClass, panelClass } from "@/components/erp/ui";
import { cn } from "@/lib/utils";

const config = { value: { label: "Nilai", color: "#60a5fa" } } satisfies ChartConfig;

export function FinanceHomePage() {
  const { data } = useWorkspace();
  const income = data.transactions.filter((item) => item.kind === "income" && item.status === "posted").reduce((sum, item) => sum + item.amount, 0);
  const expense = data.transactions.filter((item) => item.kind === "expense" && item.status === "posted").reduce((sum, item) => sum + item.amount, 0);
  const receivable = data.invoices.filter((item) => item.kind === "receivable").reduce((sum, item) => sum + (item.total - item.paid), 0);
  const payable = data.invoices.filter((item) => item.kind === "payable").reduce((sum, item) => sum + (item.total - item.paid), 0);
  const cash = data.accounts.filter((item) => item.code.startsWith("1-1")).reduce((sum, item) => sum + item.openingBalance, 0);
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Pendapatan" value={formatIdr(income, true)} hint="Diposting" />
        <KpiCard label="Pengeluaran" value={formatIdr(expense, true)} hint="Diposting" />
        <KpiCard label="Laba bersih" value={formatIdr(income - expense, true)} hint="Ilustratif" />
        <KpiCard label="Kas dan bank" value={formatIdr(cash, true)} hint="Saldo awal" />
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <article className={cn(panelClass, "p-4 xl:col-span-2")}>
          <h2 className="mb-2 text-sm font-medium">Tren bulanan ilustratif</h2>
          <ChartContainer config={config} className="aspect-auto h-56 w-full">
            <BarChart data={[{ label: "Sep", value: 80 }, { label: "Okt", value: 120 }, { label: "Nov", value: 90 }, { label: "Des", value: 140 }]}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="value" fill="var(--color-value)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </article>
        <article className={cn(panelClass, "grid content-start gap-3 p-4 text-sm")}>
          <h2 className="font-medium">Posisi</h2>
          <p>Piutang terbuka {formatIdr(receivable)}</p>
          <p>Utang terbuka {formatIdr(payable)}</p>
          <p className="text-muted-foreground">Belum termasuk jurnal berimbang.</p>
        </article>
      </div>
      <IllustrativeNote />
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
  const [amount, setAmount] = React.useState("");
  return (
    <div className="grid gap-3">
      <DataTable
        rows={data.invoices}
        getRowId={(row) => row.id}
        onRowClick={setTarget}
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
      <Sheet open={Boolean(target)} onOpenChange={(open) => !open && setTarget(null)}>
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
  const [open, setOpen] = React.useState(false);
  return (
    <div className="grid gap-3">
      {can("finance", "create") || can("hr", "create") ? <div><Button type="button" onClick={() => setOpen(true)}>Buat klaim</Button></div> : null}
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
      <Sheet open={open} onOpenChange={setOpen}>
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
              setOpen(false);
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
