"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { formatDate, formatIdr, uid } from "@/lib/format";
import { useSession } from "@/context/session.context";
import { useWorkspace } from "@/context/workspace.context";
import { useLabels } from "@/components/erp/labels";
import { useOpen } from "@/hooks/service";
import { DataTable } from "@/components/helper/table.helper";
import { Field, StatusBadge, controlClass } from "@/components/erp/ui";

export function RequestsPage() {
  const { session } = useSession();
  const { data, can, savePurchaseRequest, createOrderFromRequest } = useWorkspace();
  const labels = useLabels();
  const { current, open, close, setOpen } = useOpen<"request">();
  return (
    <div className="grid gap-3">
      {can("procurement", "create") ? <div><Button type="button" onClick={() => open("request")}>Buat permintaan</Button></div> : null}
      <DataTable
        rows={data.purchaseRequests}
        getRowId={(row) => row.id}
        getSearchText={(row) => `${row.requestNumber} ${row.justification} ${labels.person(row.requesterId)}`}
        filters={[{ id: "status", label: "Status", value: (row) => row.status, options: ["draft", "pending", "approved", "rejected", "cancelled"].map((value) => ({ value, label: value })) }]}
        columns={[
          { id: "no", header: "Nomor", cell: (row) => row.requestNumber },
          { id: "date", header: "Tanggal", sortable: true, sortValue: (row) => row.requestDate, cell: (row) => formatDate(row.requestDate) },
          { id: "who", header: "Pemohon", cell: (row) => labels.person(row.requesterId) },
          { id: "dept", header: "Departemen", cell: (row) => labels.dept(row.departmentId) },
          { id: "need", header: "Dibutuhkan", cell: (row) => formatDate(row.requiredDate) },
          { id: "items", header: "Barang", cell: (row) => row.items.map((item) => `${item.name} × ${item.quantity}`).join(", ") },
          { id: "total", header: "Estimasi", align: "right", sortValue: (row) => row.estimatedTotal, exportValue: (row) => String(row.estimatedTotal), cell: (row) => formatIdr(row.estimatedTotal) },
          { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
          { id: "act", header: "", cell: (row) => row.status === "approved" && can("procurement", "create") ? <Button type="button" size="sm" variant="outline" onClick={() => createOrderFromRequest(row.id)}>Buat PO</Button> : null },
        ]}
      />
      <Sheet open={current === "request"} onOpenChange={(next) => setOpen("request", next)}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader><SheetTitle>Permintaan pembelian</SheetTitle></SheetHeader>
          <form
            className="grid gap-3 px-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (!session?.employeeId) return;
              const form = new FormData(event.currentTarget);
              const quantity = Number(form.get("qty"));
              const estimate = Number(form.get("price"));
              savePurchaseRequest({
                requesterId: session.employeeId,
                departmentId: String(form.get("department")),
                requestDate: "2026-12-04",
                requiredDate: String(form.get("required")),
                items: [{ name: String(form.get("item")), quantity, estimate }],
                estimatedTotal: quantity * estimate,
                justification: String(form.get("why")),
              });
              close("request");
            }}
          >
            <Field label="Departemen" required>
              <select name="department" className={controlClass}>{data.departments.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
            </Field>
            <Field label="Dibutuhkan" required><Input type="date" name="required" required defaultValue="2026-12-20" /></Field>
            <Field label="Barang" required><Input name="item" required /></Field>
            <Field label="Kuantitas" required><Input name="qty" type="number" min={1} required /></Field>
            <Field label="Perkiraan harga satuan" required><Input name="price" type="number" min={0} required /></Field>
            <Field label="Justifikasi" required><Textarea name="why" required /></Field>
            <Button type="submit">Ajukan</Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function SuppliersPage() {
  const { data, can, saveSupplier } = useWorkspace();
  const { current, open, close, setOpen } = useOpen<"supplier">();
  return (
    <div className="grid gap-3">
      {can("procurement", "create") ? <div><Button type="button" onClick={() => open("supplier")}>Tambah pemasok</Button></div> : null}
      <DataTable
        rows={data.suppliers}
        getRowId={(row) => row.id}
        getSearchText={(row) => `${row.name} ${row.city} ${row.category}`}
        columns={[
          { id: "name", header: "Pemasok", sortable: true, sortValue: (row) => row.name, cell: (row) => row.name },
          { id: "cat", header: "Kategori", cell: (row) => row.category },
          { id: "city", header: "Kota", cell: (row) => row.city },
          { id: "email", header: "Email", cell: (row) => row.email },
          { id: "phone", header: "Telepon", cell: (row) => row.phone },
          { id: "rating", header: "Nilai", align: "right", sortable: true, sortValue: (row) => row.rating, cell: (row) => row.rating.toLocaleString("id-ID") },
          { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
        ]}
      />
      <Sheet open={current === "supplier"} onOpenChange={(next) => setOpen("supplier", next)}>
        <SheetContent>
          <SheetHeader><SheetTitle>Pemasok baru</SheetTitle></SheetHeader>
          <form
            className="grid gap-3 px-4"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const supplier: Supplier = {
                id: uid("sup"),
                name: String(form.get("name")),
                category: String(form.get("category")),
                email: String(form.get("email")),
                phone: String(form.get("phone")),
                city: String(form.get("city")),
                rating: 0,
                status: "active",
              };
              saveSupplier(supplier, true);
              close("supplier");
            }}
          >
            <Field label="Nama" required><Input name="name" required /></Field>
            <Field label="Kategori" required><Input name="category" required /></Field>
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

export function QuotationsPage() {
  const { data } = useWorkspace();
  const labels = useLabels();
  const groups = [...new Set(data.quotes.map((item) => item.rfq))];
  return (
    <div className="grid gap-4">
      {groups.map((rfq) => {
        const rows = data.quotes.filter((item) => item.rfq === rfq);
        const best = [...rows].sort((a, b) => a.amount - b.amount)[0];
        return (
          <section key={rfq} className="grid gap-2">
            <h2 className="text-sm font-medium">{rfq} · penawaran terendah {labels.supplier(best?.supplierId)}</h2>
            <DataTable
              rows={rows}
              getRowId={(row) => row.id}
              getSearchText={(row) => `${row.item} ${labels.supplier(row.supplierId)}`}
              columns={[
                { id: "sup", header: "Pemasok", cell: (row) => labels.supplier(row.supplierId) },
                { id: "item", header: "Barang", cell: (row) => row.item },
                { id: "amount", header: "Nilai", align: "right", sortable: true, sortValue: (row) => row.amount, exportValue: (row) => String(row.amount), cell: (row) => formatIdr(row.amount) },
                { id: "lead", header: "Hari kirim", align: "right", sortValue: (row) => row.leadDays, cell: (row) => row.leadDays },
                { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
              ]}
            />
          </section>
        );
      })}
    </div>
  );
}

export function OrdersPage() {
  const { data, can, advancePurchaseOrder } = useWorkspace();
  const labels = useLabels();
  return (
    <DataTable
      rows={data.purchaseOrders}
      getRowId={(row) => row.id}
      getSearchText={(row) => `${row.number} ${labels.supplier(row.supplierId)}`}
      filters={[{ id: "status", label: "Status", value: (row) => row.status, options: ["draft", "pending", "approved", "sent", "partial", "received", "completed", "cancelled"].map((value) => ({ value, label: value })) }]}
      columns={[
        { id: "no", header: "Nomor", cell: (row) => row.number },
        { id: "sup", header: "Pemasok", cell: (row) => labels.supplier(row.supplierId) },
        { id: "date", header: "Tanggal", sortable: true, sortValue: (row) => row.date, cell: (row) => formatDate(row.date) },
        { id: "total", header: "Total", align: "right", sortValue: (row) => row.total, exportValue: (row) => String(row.total), cell: (row) => formatIdr(row.total) },
        { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
        { id: "act", header: "", cell: (row) => can("procurement", "update") && row.status !== "completed" && row.status !== "cancelled" ? <Button type="button" size="sm" variant="outline" onClick={() => advancePurchaseOrder(row.id)}>Majukan</Button> : null },
      ]}
    />
  );
}

export function ReceiptsPage() {
  const { data, can, receiveGoods } = useWorkspace();
  const labels = useLabels();
  const openOrders = data.purchaseOrders.filter((item) => ["sent", "partial", "approved"].includes(item.status));
  return (
    <div className="grid gap-3">
      {can("procurement", "update") && openOrders.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {openOrders.map((item) => (
            <Button key={item.id} type="button" variant="outline" size="sm" onClick={() => receiveGoods(item.id)}>
              Terima {item.number}
            </Button>
          ))}
        </div>
      ) : null}
      <DataTable
        rows={data.receipts}
        getRowId={(row) => row.id}
        getSearchText={(row) => `${row.number} ${row.note}`}
        columns={[
          { id: "no", header: "Nomor", cell: (row) => row.number },
          { id: "po", header: "Pesanan", cell: (row) => data.purchaseOrders.find((item) => item.id === row.orderId)?.number ?? "—" },
          { id: "date", header: "Tanggal", cell: (row) => formatDate(row.date) },
          { id: "wh", header: "Gudang", cell: (row) => labels.warehouse(row.warehouseId) },
          { id: "note", header: "Catatan", cell: (row) => row.note },
          { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
        ]}
      />
    </div>
  );
}
