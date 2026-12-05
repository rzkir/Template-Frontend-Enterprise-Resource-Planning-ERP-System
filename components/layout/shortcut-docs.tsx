"use client";

import { SHORTCUTS } from "@/context/shorcut.context";

import { Kbd, KbdGroup } from "@/components/ui/kbd";

import { panelClass } from "@/components/erp/ui";

const detail: Record<(typeof SHORTCUTS)[number]["id"], string> = {
  search: "Membuka pencarian lintas modul dan memfokuskan kolom cari. Tetap aktif saat kursor berada di kolom isian.",
  menu: "Membuka atau menutup menu samping pada layar besar.",
  create: "Membuka atau menutup daftar tindakan buat baru sesuai izin peran.",
  notice: "Membuka atau menutup panel notifikasi.",
  help: "Membuka panel bantuan.",
  theme: "Mengganti tema ke urutan berikutnya: sistem, gelap, lalu terang.",
};

const rows = [
  ...SHORTCUTS.map((item) => ({
    id: item.id,
    label: item.label,
    keys: [...item.keys],
    detail: detail[item.id],
  })),
  {
    id: "escape",
    label: "Tutup panel",
    keys: ["Esc"],
    detail: "Menutup pencarian, buat cepat, notifikasi, tema, profil, dan bantuan.",
  },
];

export function ShortcutDocs() {
  return (
    <div className="mx-auto grid max-w-3xl gap-4">
      <div className="grid gap-1">
        <h1 className="text-xl font-semibold tracking-tight">Pintasan keyboard</h1>
        <p className="text-sm text-muted-foreground">
          Tombol ini berlaku di seluruh ruang kerja. Di Mac, Ctrl sama dengan ⌘. Selain pencarian dan Esc, pintasan tidak berjalan saat kursor berada di kolom isian.
        </p>
      </div>
      <ul className={`${panelClass} divide-y divide-border`}>
        {rows.map((item) => (
          <li key={item.id} className="flex items-start justify-between gap-6 px-4 py-3">
            <div className="grid gap-1">
              <p className="text-sm font-medium">{item.label}</p>
              <p className="text-sm text-muted-foreground">{item.detail}</p>
            </div>
            <KbdGroup className="shrink-0 pt-0.5">
              {item.keys.map((key) => (
                <Kbd key={key}>{key}</Kbd>
              ))}
            </KbdGroup>
          </li>
        ))}
      </ul>
    </div>
  );
}
