"use client";

import * as React from "react";

import { Input } from "@/components/ui/input";

import { DialogField, DialogInput, DialogSelect, FormDialog } from "@/components/helper/dialog.helper";

const categories = ["Penjualan jasa", "Penjualan produk", "Operasional", "Aset & perlengkapan", "Sumber daya manusia"];

const methods = ["Transfer bank", "Kartu perusahaan", "Kas perusahaan"];

export function FinanceTransactionDialog({
    open,
    onOpenChange,
    onSubmit,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (input: { kind: "income" | "expense"; description: string; category: string; amount: number; method: string }) => void;
}) {
    const [kind, setKind] = React.useState<"income" | "expense">("income");
    const [category, setCategory] = React.useState(categories[0]);
    const [method, setMethod] = React.useState(methods[0]);

    return (
        <FormDialog
            open={open}
            onOpenChange={onOpenChange}
            title="Tambah transaksi"
            description="Catat pemasukan atau pengeluaran baru ke ringkasan keuangan."
            submitLabel="Simpan transaksi"
            onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                const amount = Number(form.get("amount"));
                if (!Number.isFinite(amount) || amount <= 0) return;
                onSubmit({
                    kind,
                    description: String(form.get("description")),
                    category,
                    amount,
                    method,
                });
                event.currentTarget.reset();
                setKind("income");
                setCategory(categories[0]);
                setMethod(methods[0]);
            }}
        >
            <DialogSelect
                label="Jenis transaksi"
                value={kind}
                onValueChange={(value) => setKind(value === "expense" ? "expense" : "income")}
                options={[
                    { value: "income", label: "Pemasukan" },
                    { value: "expense", label: "Pengeluaran" },
                ]}
            />
            <DialogInput name="description" label="Uraian" required placeholder="Contoh: Pembayaran dari pelanggan" />
            <DialogSelect
                label="Kategori"
                value={category}
                onValueChange={setCategory}
                options={categories.map((item) => ({ value: item, label: item }))}
            />
            <DialogField label="Nominal">
                <div className="relative mt-2">
                    <span className="absolute top-1/2 left-3 -translate-y-1/2 text-sm font-normal text-muted-foreground">Rp</span>
                    <Input name="amount" type="number" min="1" step="1" required placeholder="0" className="h-11 rounded-xl pl-10 font-normal shadow-none tabular-nums" />
                </div>
            </DialogField>
            <DialogSelect
                label="Metode pembayaran"
                value={method}
                onValueChange={setMethod}
                options={methods.map((item) => ({ value: item, label: item }))}
            />
        </FormDialog>
    );
}
