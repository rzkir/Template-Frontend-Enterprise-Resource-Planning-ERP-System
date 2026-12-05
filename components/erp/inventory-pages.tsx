"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { formatDate, formatIdr, uid } from "@/lib/format";
import { useWorkspace } from "@/context/workspace.context";
import { useLabels } from "@/components/erp/labels";
import { DataTable } from "@/components/helper/table.helper";
import { ProductDetailsSheet } from "@/components/helper/sheets.helper";
import { useOpen } from "@/hooks/service";
import { Field, IllustrativeNote, StatusBadge, controlClass, panelClass } from "@/components/erp/ui";
import { cn } from "@/lib/utils";

function qtyOf(productId: string, stock: { productId: string; quantity: number }[]) {
  return stock.filter((item) => item.productId === productId).reduce((sum, item) => sum + item.quantity, 0);
}

export function ProductsPage() {
  const { data, can, saveProduct } = useWorkspace();
  const { current, open, close, setOpen } = useOpen<"create" | "detail">();
  const [product, setProduct] = React.useState<Product | null>(null);
  return (
    <div className="grid gap-3">
      <DataTable
        title="produk"
        rows={data.products}
        getRowId={(row) => row.id}
        onRowClick={(row) => { setProduct(row); open("detail"); }}
        getSearchText={(row) => `${row.sku} ${row.name} ${row.category}`}
        filters={[{ id: "cat", label: "Kategori", value: (row) => row.category, options: [...new Set(data.products.map((item) => item.category))].map((value) => ({ value, label: value })) }]}
        toolbarEnd={can("inventory", "create") ? <Button type="button" onClick={() => open("create")}>Tambah produk</Button> : null}
        columns={[
          { id: "sku", header: "SKU", mono: true, sortValue: (row) => row.sku, cell: (row) => row.sku },
          { id: "name", header: "Produk", sortValue: (row) => row.name, cell: (row) => <span className="font-medium">{row.name}</span> },
          { id: "cat", header: "Kategori", cell: (row) => <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs">{row.category}</span> },
          { id: "unit", header: "Satuan", cell: (row) => <span className="text-muted-foreground">{row.unit}</span> },
          { id: "qty", header: "Stok", align: "right", sortValue: (row) => qtyOf(row.id, data.stock), cell: (row) => { const quantity = qtyOf(row.id, data.stock); return <span className={cn("font-medium", quantity <= row.reorderPoint && "text-destructive")}>{quantity.toLocaleString("id-ID")}</span>; } },
          { id: "cost", header: "Pokok", align: "right", sortValue: (row) => row.cost, exportValue: (row) => String(row.cost), cell: (row) => formatIdr(row.cost) },
          { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
        ]}
      />
      <ProductDetailsSheet product={current === "detail" ? product : null} onClose={() => { close("detail"); setProduct(null); }} />
      <Sheet open={current === "create"} onOpenChange={(next) => setOpen("create", next)}>
        <SheetContent className="overflow-y-auto sm:max-w-md">
          <SheetHeader><SheetTitle>Produk baru</SheetTitle></SheetHeader>
          <form
            className="grid gap-3 px-4"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              saveProduct({
                id: uid("prd"),
                sku: String(form.get("sku")),
                name: String(form.get("name")),
                category: String(form.get("category")),
                unit: String(form.get("unit")),
                cost: Number(form.get("cost")),
                price: Number(form.get("price")),
                reorderPoint: Number(form.get("reorder")),
                status: "active",
              }, true);
              close("create");
            }}
          >
            <Field label="SKU" required><Input name="sku" required /></Field>
            <Field label="Nama" required><Input name="name" required /></Field>
            <Field label="Kategori" required><Input name="category" required defaultValue="Umum" /></Field>
            <Field label="Satuan" required><Input name="unit" required defaultValue="Pcs" /></Field>
            <Field label="Harga pokok" required><Input name="cost" type="number" required min={0} /></Field>
            <Field label="Harga jual" required><Input name="price" type="number" required min={0} /></Field>
            <Field label="Titik pesan ulang" required><Input name="reorder" type="number" required min={0} defaultValue={5} /></Field>
            <Button type="submit">Simpan</Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function WarehousesPage() {
  const { data } = useWorkspace();
  return (
    <DataTable
      title="gudang"
      rows={data.warehouses}
      getRowId={(row) => row.id}
      getSearchText={(row) => `${row.code} ${row.name} ${row.location}`}
      columns={[
        { id: "code", header: "Kode", mono: true, cell: (row) => row.code },
        { id: "name", header: "Gudang", cell: (row) => <span className="font-medium">{row.name}</span> },
        { id: "loc", header: "Lokasi", cell: (row) => <span className="text-muted-foreground">{row.location}</span> },
        {
          id: "mgr", header: "Penanggung jawab", cell: (row) => (
            <span className="inline-flex items-center gap-2">
              <span className="grid size-6 place-items-center rounded-full bg-accent text-[10px] font-semibold text-accent-foreground">{row.manager.split(" ").map((part) => part[0]).join("")}</span>
              {row.manager}
            </span>
          )
        },
        { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
      ]}
    />
  );
}

export function StockPage() {
  const { data } = useWorkspace();
  const labels = useLabels();
  const rows = data.stock.map((item) => ({ ...item, product: data.products.find((product) => product.id === item.productId) }));
  return (
    <div className="grid gap-3">
      <IllustrativeNote>Saldo berubah saat penyesuaian disimpan. Transfer yang masih berjalan belum mengurangi stok tujuan.</IllustrativeNote>
      <DataTable
        title="stok"
        rows={rows}
        getRowId={(row) => row.id}
        getSearchText={(row) => `${row.product?.name ?? ""} ${labels.warehouse(row.warehouseId)} ${row.location}`}
        columns={[
          { id: "product", header: "Produk", cell: (row) => <span className="font-medium">{row.product?.name ?? "—"}</span> },
          { id: "wh", header: "Gudang", cell: (row) => labels.warehouse(row.warehouseId) },
          { id: "loc", header: "Lokasi", mono: true, cell: (row) => row.location },
          { id: "qty", header: "Kuantitas", align: "right", sortable: true, sortValue: (row) => row.quantity, cell: (row) => row.quantity },
          { id: "value", header: "Nilai", align: "right", sortValue: (row) => row.quantity * (row.product?.cost ?? 0), exportValue: (row) => String(row.quantity * (row.product?.cost ?? 0)), cell: (row) => formatIdr(row.quantity * (row.product?.cost ?? 0)) },
          { id: "alert", header: "Kondisi", cell: (row) => row.quantity <= (row.product?.reorderPoint ?? 0) ? <StatusBadge value="late" label="Rendah" /> : <StatusBadge value="active" label="Aman" /> },
        ]}
      />
    </div>
  );
}

export function MovementsPage() {
  const { data, can, saveMovement, confirmTransfer } = useWorkspace();
  const labels = useLabels();
  const { current, open, close, setOpen } = useOpen<"transfer">();
  return (
    <div className="grid gap-3">
      <DataTable
        title="pergerakan"
        rows={data.movements}
        getRowId={(row) => row.id}
        getSearchText={(row) => `${row.number} ${labels.product(row.productId)} ${row.note}`}
        filters={[{ id: "type", label: "Jenis", value: (row) => row.type, options: [{ value: "in", label: "Masuk" }, { value: "out", label: "Keluar" }, { value: "transfer", label: "Transfer" }, { value: "adjustment", label: "Penyesuaian" }, { value: "return", label: "Retur" }] }]}
        toolbarEnd={can("inventory", "create") ? <Button type="button" onClick={() => open("transfer")}>Transfer stok</Button> : null}
        columns={[
          { id: "no", header: "Nomor", mono: true, cell: (row) => row.number },
          { id: "date", header: "Tanggal", sortValue: (row) => row.date, cell: (row) => formatDate(row.date) },
          { id: "type", header: "Jenis", cell: (row) => <StatusBadge value={row.type} /> },
          { id: "product", header: "Produk", cell: (row) => <span className="font-medium">{labels.product(row.productId)}</span> },
          { id: "qty", header: "Kuantitas", align: "right", sortValue: (row) => row.quantity, cell: (row) => row.quantity },
          { id: "route", header: "Rute", cell: (row) => <span className="text-muted-foreground">{labels.warehouse(row.fromWarehouseId)} → {labels.warehouse(row.toWarehouseId)}</span> },
          { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
          { id: "act", header: "", align: "right", cell: (row) => row.status === "in_transit" && can("inventory", "update") ? <Button type="button" size="sm" variant="outline" onClick={() => confirmTransfer(row.id)}>Terima</Button> : null },
        ]}
      />
      <Sheet open={current === "transfer"} onOpenChange={(next) => setOpen("transfer", next)}>
        <SheetContent>
          <SheetHeader><SheetTitle>Transfer antar gudang</SheetTitle></SheetHeader>
          <form
            className="grid gap-3 px-4"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              saveMovement({
                date: "2026-12-04",
                type: "transfer",
                productId: String(form.get("product")),
                quantity: Number(form.get("qty")),
                fromWarehouseId: String(form.get("from")),
                toWarehouseId: String(form.get("to")),
                note: String(form.get("note")),
                status: "pending",
              });
              close("transfer");
            }}
          >
            <Field label="Produk" required>
              <select name="product" className={controlClass}>{data.products.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
            </Field>
            <Field label="Dari" required>
              <select name="from" className={controlClass}>{data.warehouses.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
            </Field>
            <Field label="Ke" required>
              <select name="to" className={controlClass}>{data.warehouses.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
            </Field>
            <Field label="Kuantitas" required><Input name="qty" type="number" min={1} required /></Field>
            <Field label="Catatan" required><Textarea name="note" required /></Field>
            <Button type="submit">Kirim</Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function AdjustmentsPage() {
  const { data, can, adjustStock } = useWorkspace();
  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
      {can("inventory", "update") ? (
        <form
          className={cn(panelClass, "grid h-fit gap-3 p-4")}
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            adjustStock(String(form.get("product")), String(form.get("warehouse")), Number(form.get("delta")), String(form.get("note")));
            event.currentTarget.reset();
          }}
        >
          <h2 className="text-sm font-medium">Stok opname</h2>
          <Field label="Produk" required>
            <select name="product" className={controlClass}>{data.products.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
          </Field>
          <Field label="Gudang" required>
            <select name="warehouse" className={controlClass}>{data.warehouses.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
          </Field>
          <Field label="Selisih" required><Input name="delta" type="number" required placeholder="Mis. -2 atau 5" /></Field>
          <Field label="Alasan" required><Textarea name="note" required /></Field>
          <Button type="submit">Simpan penyesuaian</Button>
        </form>
      ) : null}
      <DataTable
        title="opname"
        rows={data.movements.filter((item) => item.type === "adjustment")}
        getRowId={(row) => row.id}
        getSearchText={(row) => `${row.number} ${row.note}`}
        columns={[
          { id: "no", header: "Nomor", cell: (row) => row.number },
          { id: "date", header: "Tanggal", cell: (row) => formatDate(row.date) },
          { id: "product", header: "Produk", cell: (row) => data.products.find((item) => item.id === row.productId)?.name ?? "—" },
          { id: "qty", header: "Selisih", align: "right", cell: (row) => row.quantity },
          { id: "note", header: "Catatan", cell: (row) => row.note },
        ]}
        emptyTitle="Belum ada opname"
        emptyDescription="Simpan penyesuaian untuk mencatat selisih."
      />
    </div>
  );
}
