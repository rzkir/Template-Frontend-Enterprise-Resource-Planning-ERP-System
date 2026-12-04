"use client";

import * as React from "react";
import { ArrowRight, ArrowRightLeft, Boxes, MapPin, Package, Receipt, ShoppingBag, Warehouse } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/helper/table.helper";
import { StatusBadge } from "@/components/erp/ui";
import { useWorkspace } from "@/context/workspace.context";
import { formatDate, formatIdr } from "@/lib/format";

const sections = ["Ringkasan", "Stok", "Lokasi", "Pergerakan", "Pembelian", "Penjualan"] as const;

function DetailField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 border-b border-border py-4">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1.5 text-sm font-medium wrap-break-word">{children}</dd>
    </div>
  );
}

function ProductDetails({ product }: { product: Product }) {
  const { data } = useWorkspace();
  const [section, setSection] = React.useState<(typeof sections)[number]>("Ringkasan");
  const balances = data.stock.filter((item) => item.productId === product.id);
  const history = data.movements.filter((item) => item.productId === product.id);
  const quantity = balances.reduce((sum, item) => sum + item.quantity, 0);
  const warehouseName = (id?: string) => data.warehouses.find((item) => item.id === id)?.name ?? "—";

  return (
    <>
            <SheetHeader className="shrink-0 border-b border-border px-5 pt-7 pb-6 text-left sm:px-7">
              <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Package className="size-4" /> Detail produk <span className="text-border">/</span>
                <span className="font-mono">{product.sku}</span>
              </p>
              <div className="flex items-start gap-4 pt-3">
                <div className="grid size-12 shrink-0 place-items-center rounded-lg border border-primary/15 bg-accent text-primary">
                  <Package className="size-6" />
                </div>
                <div className="min-w-0 flex-1 pr-3">
                  <SheetTitle className="text-xl leading-snug wrap-break-word sm:text-2xl">{product.name}</SheetTitle>
                  <SheetDescription className="mt-2 flex flex-wrap items-center gap-2">
                    <span>{product.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>Per {product.unit.toLowerCase()}</span>
                  </SheetDescription>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-3">
                <StatusBadge value={product.status} />
                <StatusBadge value={quantity <= product.reorderPoint ? "late" : "active"} label={quantity <= product.reorderPoint ? "Stok rendah" : "Stok aman"} />
              </div>
            </SheetHeader>

            <div className="flex min-h-0 flex-1 flex-col">
              <div className="shrink-0 overflow-x-auto border-b border-border px-5 sm:px-7">
                <div role="tablist" aria-label="Detail produk" className="flex h-12 w-max items-center gap-5">
                  {sections.map((item) => (
                    <button
                      key={item}
                      type="button"
                      role="tab"
                      aria-selected={section === item}
                      onClick={() => setSection(item)}
                      className={section === item ? "h-full border-b-2 border-primary text-xs text-primary" : "h-full border-b-2 border-transparent text-xs text-muted-foreground"}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-7">
                {section === "Ringkasan" ? (
                  <div className="space-y-7">
                    <div className="grid grid-cols-2 gap-y-5 border-b border-border pb-6 sm:grid-cols-3">
                      <div>
                        <p className="text-xs text-muted-foreground">Total stok</p>
                        <p className="mt-2 text-2xl font-semibold tabular-nums">{quantity.toLocaleString("id-ID")} <span className="text-xs font-normal text-muted-foreground">{product.unit}</span></p>
                      </div>
                      <div className="border-l border-border pl-5">
                        <p className="text-xs text-muted-foreground">Harga pokok</p>
                        <p className="mt-2 text-lg font-semibold wrap-break-word tabular-nums">{formatIdr(product.cost)}</p>
                      </div>
                      <div className="col-span-2 sm:col-span-1 sm:border-l sm:border-border sm:pl-5">
                        <p className="text-xs text-muted-foreground">Nilai persediaan</p>
                        <p className="mt-2 text-lg font-semibold wrap-break-word tabular-nums">{formatIdr(quantity * product.cost)}</p>
                      </div>
                    </div>
                    <section>
                      <h3 className="flex items-center gap-2 text-sm font-semibold"><Package className="size-4 text-muted-foreground" /> Informasi produk</h3>
                      <dl className="grid grid-cols-2 gap-x-6">
                        <DetailField label="SKU"><span className="font-mono">{product.sku}</span></DetailField>
                        <DetailField label="Kategori">{product.category}</DetailField>
                        <DetailField label="Satuan">{product.unit}</DetailField>
                        <DetailField label="Titik pesan ulang">{product.reorderPoint} {product.unit}</DetailField>
                        <DetailField label="Batch">{product.batch ?? "—"}</DetailField>
                        <DetailField label="Nomor serial">{product.serial ?? "—"}</DetailField>
                        <DetailField label="Kedaluwarsa">{product.expiry ? formatDate(product.expiry) : "—"}</DetailField>
                        <DetailField label="Status"><StatusBadge value={product.status} /></DetailField>
                      </dl>
                    </section>
                    <section>
                      <div className="mb-4 flex items-center justify-between">
                        <h3 className="flex items-center gap-2 text-sm font-semibold"><Warehouse className="size-4 text-muted-foreground" /> Sebaran stok</h3>
                        <span className="text-xs text-muted-foreground">{balances.length} lokasi</span>
                      </div>
                      <div className="divide-y divide-border">
                        {balances.map((item) => (
                          <div key={item.id} className="flex items-center justify-between gap-4 py-3">
                            <div>
                              <p className="text-sm font-medium">{warehouseName(item.warehouseId)}</p>
                              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="size-3" />{item.location}</p>
                            </div>
                            <p className="shrink-0 text-sm font-semibold tabular-nums">{item.quantity} <span className="font-normal text-muted-foreground">{product.unit}</span></p>
                          </div>
                        ))}
                      </div>
                    </section>
                    <p className="text-xs text-muted-foreground">Nilai persediaan = kuantitas × harga pokok prototipe.</p>
                  </div>
                ) : null}

                {section === "Stok" ? (
                  <div className="space-y-4">
                    <h3 className="flex items-center gap-2 text-sm font-semibold"><Boxes className="size-4 text-muted-foreground" /> Stok per gudang</h3>
                    <DataTable
                      title={`stok-${product.sku}`}
                      rows={balances}
                      getRowId={(row) => row.id}
                      getSearchText={(row) => `${warehouseName(row.warehouseId)} ${row.location}`}
                      columns={[
                        { id: "warehouse", header: "Gudang", cell: (row) => warehouseName(row.warehouseId), exportValue: (row) => warehouseName(row.warehouseId) },
                        { id: "location", header: "Lokasi", mono: true, cell: (row) => row.location },
                        { id: "quantity", header: "Stok", align: "right", sortValue: (row) => row.quantity, cell: (row) => `${row.quantity} ${product.unit}` },
                        { id: "value", header: "Nilai", align: "right", sortValue: (row) => row.quantity * product.cost, cell: (row) => formatIdr(row.quantity * product.cost) },
                      ]}
                    />
                  </div>
                ) : null}

                {section === "Lokasi" ? (
                  <div className="space-y-4">
                    <h3 className="flex items-center gap-2 text-sm font-semibold"><MapPin className="size-4 text-muted-foreground" /> Lokasi penyimpanan</h3>
                    <div className="divide-y divide-border">
                      {balances.map((item) => {
                        const warehouse = data.warehouses.find((entry) => entry.id === item.warehouseId);
                        return (
                          <div key={item.id} className="flex items-start gap-3 py-5">
                            <Warehouse className="mt-1 size-5 shrink-0 text-primary" />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium">{warehouse?.name ?? "—"}</p>
                              <p className="mt-1 text-xs text-muted-foreground">{warehouse?.location ?? "—"}</p>
                              <p className="mt-3 text-xs text-muted-foreground">Penanggung jawab <span className="ml-2 text-foreground">{warehouse?.manager ?? "—"}</span></p>
                            </div>
                            <span className="rounded-md border border-border bg-muted px-2 py-1 font-mono text-xs">{item.location}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {section === "Pergerakan" ? (
                  <div className="space-y-4">
                    <h3 className="flex items-center gap-2 text-sm font-semibold"><ArrowRightLeft className="size-4 text-muted-foreground" /> Riwayat pergerakan</h3>
                    <DataTable
                      title={`pergerakan-${product.sku}`}
                      rows={history}
                      getRowId={(row) => row.id}
                      getSearchText={(row) => row.number}
                      columns={[
                        { id: "number", header: "Nomor / Tanggal", cell: (row) => <div><p className="font-mono text-xs">{row.number}</p><p className="mt-1 text-xs text-muted-foreground">{formatDate(row.date)}</p></div>, exportValue: (row) => `${row.number} ${row.date}` },
                        { id: "type", header: "Jenis", cell: (row) => <StatusBadge value={row.type} />, exportValue: (row) => row.type },
                        { id: "qty", header: "Jumlah", align: "right", sortValue: (row) => row.quantity, cell: (row) => row.quantity },
                        { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} />, exportValue: (row) => row.status },
                      ]}
                    />
                    {history.map((item) => (
                      <div key={item.id} className="flex flex-wrap items-center gap-2 border-b border-border pb-3 text-xs text-muted-foreground">
                        <span className="font-mono">{item.number}</span>
                        <span>{warehouseName(item.fromWarehouseId)}</span>
                        <ArrowRight className="size-3" />
                        <span>{warehouseName(item.toWarehouseId)}</span>
                      </div>
                    ))}
                  </div>
                ) : null}

                {section === "Pembelian" || section === "Penjualan" ? (
                  <div>
                    <h3 className="text-sm font-semibold">Riwayat {section.toLowerCase()}</h3>
                    <div className="flex flex-col items-center py-16 text-center">
                      {section === "Pembelian" ? <Receipt className="mb-4 size-9 text-muted-foreground/60" /> : <ShoppingBag className="mb-4 size-9 text-muted-foreground/60" />}
                      <p className="text-sm font-medium">Belum ada data {section.toLowerCase()}</p>
                      <p className="mt-2 text-xs text-muted-foreground">Tidak ada transaksi {section.toLowerCase()} yang terhubung.</p>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-border bg-muted/40 px-5 py-4 sm:px-7">
              <span className="font-mono text-xs text-muted-foreground">{product.sku}</span>
              <SheetClose render={<Button variant="outline" />}>Tutup detail</SheetClose>
            </footer>
    </>
  );
}

export function ProductDetailsSheet({ product, onClose }: { product: Product | null; onClose: () => void }) {
  return (
    <Sheet open={product !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <SheetContent className="flex w-full flex-col gap-0 overflow-hidden bg-card p-0 sm:max-w-280 data-[side=right]:sm:max-w-280">
        {product ? <ProductDetails key={product.id} product={product} /> : null}
      </SheetContent>
    </Sheet>
  );
}
