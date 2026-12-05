"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { formatDate, formatIdr, uid } from "@/lib/format";
import { useWorkspace } from "@/context/workspace.context";
import { useLabels } from "@/components/erp/labels";
import { useOpen } from "@/hooks/service";
import { DataTable } from "@/components/helper/table.helper";
import { Field, StatusBadge, controlClass, panelClass } from "@/components/erp/ui";
import { cn } from "@/lib/utils";

const stages: { id: Lead["stage"]; label: string }[] = [
  { id: "new", label: "Baru" },
  { id: "contacted", label: "Dihubungi" },
  { id: "qualified", label: "Terkualifikasi" },
  { id: "proposal", label: "Proposal" },
  { id: "negotiation", label: "Negosiasi" },
  { id: "won", label: "Menang" },
  { id: "lost", label: "Kalah" },
];

export function CustomersPage() {
  const { data, can, saveCustomer } = useWorkspace();
  const { current, open, close, setOpen } = useOpen<"customer">();
  return (
    <div className="grid gap-3">
      {can("sales", "create") ? <div><Button type="button" onClick={() => open("customer")}>Tambah pelanggan</Button></div> : null}
      <DataTable
        rows={data.customers}
        getRowId={(row) => row.id}
        getSearchText={(row) => `${row.name} ${row.city} ${row.industry}`}
        columns={[
          { id: "name", header: "Pelanggan", sortable: true, sortValue: (row) => row.name, cell: (row) => row.name },
          { id: "ind", header: "Industri", cell: (row) => row.industry },
          { id: "city", header: "Kota", cell: (row) => row.city },
          { id: "email", header: "Email", cell: (row) => row.email },
          { id: "owner", header: "Pemilik", cell: (row) => row.owner },
          { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
        ]}
      />
      <Sheet open={current === "customer"} onOpenChange={(next) => setOpen("customer", next)}>
        <SheetContent>
          <SheetHeader><SheetTitle>Pelanggan baru</SheetTitle></SheetHeader>
          <form
            className="grid gap-3 px-4"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const customer: Customer = {
                id: uid("cus"),
                name: String(form.get("name")),
                industry: String(form.get("industry")),
                email: String(form.get("email")),
                phone: String(form.get("phone")),
                city: String(form.get("city")),
                owner: "Lala Putri",
                status: "active",
              };
              saveCustomer(customer, true);
              close("customer");
            }}
          >
            <Field label="Nama" required><Input name="name" required /></Field>
            <Field label="Industri" required><Input name="industry" required /></Field>
            <Field label="Email" required><Input name="email" type="email" required /></Field>
            <Field label="Telepon" required><Input name="phone" required /></Field>
            <Field label="Kota" required><Input name="city" required /></Field>
            <Button type="submit">Simpan</Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function LeadsPage() {
  const { data, can, moveLead } = useWorkspace();
  const [drag, setDrag] = React.useState<string | null>(null);
  return (
    <div className="grid gap-3">
      <div className="flex gap-3 overflow-x-auto pb-2">
        {stages.map((stage) => (
          <section
            key={stage.id}
            className={cn(panelClass, "w-64 shrink-0 p-2")}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => {
              if (drag && can("sales", "update")) moveLead(drag, stage.id);
              setDrag(null);
            }}
          >
            <h2 className="px-1 py-1 text-xs font-medium text-muted-foreground">{stage.label}</h2>
            <div className="grid gap-2">
              {data.leads.filter((item) => item.stage === stage.id).map((lead) => (
                <article key={lead.id} draggable onDragStart={() => setDrag(lead.id)} className="cursor-grab rounded-xl bg-background p-3 text-sm ring-1 ring-border">
                  <p className="font-medium">{lead.company}</p>
                  <p className="text-muted-foreground">{lead.name}</p>
                  <p className="mt-2 tabular-nums">{formatIdr(lead.value, true)}</p>
                  <label className="mt-2 grid gap-1 text-[11px] text-muted-foreground">
                    Pindahkan
                    <select className={controlClass} value={lead.stage} onChange={(event) => moveLead(lead.id, event.target.value as Lead["stage"])} aria-label={`Tahap ${lead.company}`}>
                      {stages.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                    </select>
                  </label>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export function SalesQuotesPage() {
  const { data, can, acceptQuote } = useWorkspace();
  const labels = useLabels();
  return (
    <DataTable
      rows={data.salesQuotes}
      getRowId={(row) => row.id}
      getSearchText={(row) => `${row.number} ${labels.customer(row.customerId)}`}
      columns={[
        { id: "no", header: "Nomor", cell: (row) => row.number },
        { id: "cus", header: "Pelanggan", cell: (row) => labels.customer(row.customerId) },
        { id: "date", header: "Tanggal", cell: (row) => formatDate(row.date) },
        { id: "until", header: "Berlaku sampai", cell: (row) => formatDate(row.validUntil) },
        { id: "total", header: "Total", align: "right", sortValue: (row) => row.total, exportValue: (row) => String(row.total), cell: (row) => formatIdr(row.total) },
        { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
        { id: "act", header: "", cell: (row) => row.status === "sent" && can("sales", "update") ? <Button type="button" size="sm" onClick={() => acceptQuote(row.id)}>Diterima</Button> : null },
      ]}
    />
  );
}

export function SalesOrdersPage() {
  const { data, can, advanceSalesOrder } = useWorkspace();
  const labels = useLabels();
  return (
    <DataTable
      rows={data.salesOrders}
      getRowId={(row) => row.id}
      getSearchText={(row) => `${row.number} ${labels.customer(row.customerId)}`}
      columns={[
        { id: "no", header: "Nomor", cell: (row) => row.number },
        { id: "cus", header: "Pelanggan", cell: (row) => labels.customer(row.customerId) },
        { id: "date", header: "Tanggal", sortable: true, sortValue: (row) => row.date, cell: (row) => formatDate(row.date) },
        { id: "total", header: "Total", align: "right", sortValue: (row) => row.total, exportValue: (row) => String(row.total), cell: (row) => formatIdr(row.total) },
        { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
        { id: "act", header: "", cell: (row) => can("sales", "update") && !["paid", "returned"].includes(row.status) ? <Button type="button" size="sm" variant="outline" onClick={() => advanceSalesOrder(row.id)}>Lanjutkan</Button> : null },
      ]}
    />
  );
}
