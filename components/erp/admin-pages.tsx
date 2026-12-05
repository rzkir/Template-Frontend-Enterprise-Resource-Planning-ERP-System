"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import { Textarea } from "@/components/ui/textarea";

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

import { ACTION_LABEL, ALL_ACTIONS, MODULES, ROLE_LABEL, ROLE_SUMMARY } from "@/lib/permissions";

import { exportCsv, exportExcel } from "@/lib/export";

import { formatDate, formatDateTime, formatIdr, uid } from "@/lib/format";

import { useSession } from "@/context/session.context";

import { useOpen } from "@/hooks/service";

import { useWorkspace } from "@/context/workspace.context";

import { useTheme } from "@/context/thema.context";

import { DataTable } from "@/components/helper/table.helper";

import { Field, IllustrativeNote, StatusBadge, controlClass, panelClass } from "@/components/erp/ui";

import { cn } from "@/lib/utils";

const docLabels: Record<DocumentItem["category"], string> = {
  company: "Perusahaan",
  employee: "Karyawan",
  contract: "Kontrak",
  finance: "Keuangan",
  procurement: "Pengadaan",
  project: "Proyek",
  legal: "Legal",
};

export function AssetsPage() {
  const { data, can, saveAsset } = useWorkspace();
  const { current, open, close, setOpen } = useOpen<"asset">();
  return (
    <div className="grid gap-3">
      <IllustrativeNote>Penyusutan ditampilkan sebagai pratinjau garis lurus 5 tahun, bukan perhitungan akuntansi final.</IllustrativeNote>
      {can("assets", "create") ? <div><Button type="button" onClick={() => open("asset")}>Catat aset</Button></div> : null}
      <DataTable
        rows={data.assets}
        getRowId={(row) => row.id}
        getSearchText={(row) => `${row.code} ${row.name} ${row.category} ${row.location}`}
        columns={[
          { id: "code", header: "Kode", cell: (row) => row.code },
          { id: "name", header: "Aset", cell: (row) => row.name },
          { id: "cat", header: "Kategori", cell: (row) => row.category },
          { id: "loc", header: "Lokasi", cell: (row) => row.location },
          { id: "who", header: "Pemakai", cell: (row) => row.assignee ?? "—" },
          { id: "cost", header: "Perolehan", align: "right", sortValue: (row) => row.cost, exportValue: (row) => String(row.cost), cell: (row) => formatIdr(row.cost) },
          { id: "dep", header: "Penyusutan/tahun", align: "right", exportValue: (row) => String(Math.round(row.cost / 5)), cell: (row) => formatIdr(Math.round(row.cost / 5)) },
          { id: "cond", header: "Kondisi", cell: (row) => <StatusBadge value={row.condition} /> },
          { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
        ]}
      />
      <Sheet open={current === "asset"} onOpenChange={(next) => setOpen("asset", next)}>
        <SheetContent>
          <SheetHeader><SheetTitle>Aset baru</SheetTitle></SheetHeader>
          <form
            className="grid gap-3 px-4"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const asset: Asset = {
                id: uid("ast"),
                code: `AST-${data.assets.length + 40}`,
                name: String(form.get("name")),
                category: String(form.get("category")),
                location: String(form.get("location")),
                assignee: String(form.get("assignee") || "") || undefined,
                acquiredAt: String(form.get("date")),
                cost: Number(form.get("cost")),
                condition: "good",
                status: form.get("assignee") ? "assigned" : "available",
              };
              saveAsset(asset, true);
              close("asset");
            }}
          >
            <Field label="Nama" required><Input name="name" required /></Field>
            <Field label="Kategori" required><Input name="category" required /></Field>
            <Field label="Lokasi" required><Input name="location" required /></Field>
            <Field label="Pemakai"><Input name="assignee" /></Field>
            <Field label="Tanggal perolehan" required><Input type="date" name="date" required defaultValue="2026-12-04" /></Field>
            <Field label="Nilai perolehan" required><Input type="number" name="cost" required min={0} /></Field>
            <Button type="submit">Simpan</Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function DocumentsPage() {
  const { data, can, addDocument, downloadDocument } = useWorkspace();
  const { current, open, close, setOpen } = useOpen<"document">();
  const [folder, setFolder] = React.useState("all");
  const folders = ["all", ...new Set(data.documents.map((item) => item.folder))];
  const rows = data.documents.filter((item) => folder === "all" || item.folder === folder);
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-2">
        {folders.map((item) => (
          <Button key={item} type="button" size="sm" variant={folder === item ? "default" : "outline"} onClick={() => setFolder(item)}>
            {item === "all" ? "Semua folder" : item}
          </Button>
        ))}
        {can("documents", "create") ? <Button type="button" size="sm" onClick={() => open("document")}>Tambah metadata</Button> : null}
      </div>
      <DataTable
        rows={rows}
        getRowId={(row) => row.id}
        getSearchText={(row) => `${row.name} ${row.folder} ${row.owner}`}
        columns={[
          { id: "name", header: "Berkas", cell: (row) => row.name },
          { id: "folder", header: "Folder", cell: (row) => row.folder },
          { id: "cat", header: "Kategori", cell: (row) => docLabels[row.category] },
          { id: "ver", header: "Versi", cell: (row) => row.version },
          { id: "owner", header: "Pemilik", cell: (row) => row.owner },
          { id: "exp", header: "Kedaluwarsa", cell: (row) => row.expiresAt ? formatDate(row.expiresAt) : "—" },
          { id: "dl", header: "Unduhan", align: "right", sortValue: (row) => row.downloads, cell: (row) => row.downloads },
          { id: "act", header: "", cell: (row) => <Button type="button" size="sm" variant="outline" onClick={() => downloadDocument(row.id)}>Unduh</Button> },
        ]}
      />
      <Sheet open={current === "document"} onOpenChange={(next) => setOpen("document", next)}>
        <SheetContent>
          <SheetHeader><SheetTitle>Dokumen</SheetTitle></SheetHeader>
          <form
            className="grid gap-3 px-4"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              addDocument({
                name: String(form.get("name")),
                folder: String(form.get("folder")),
                category: String(form.get("category")) as DocumentItem["category"],
                owner: String(form.get("owner")),
                expiresAt: String(form.get("expires") || "") || undefined,
              });
              close("document");
            }}
          >
            <Field label="Nama berkas" required><Input name="name" required /></Field>
            <Field label="Folder" required><Input name="folder" required defaultValue="Umum" /></Field>
            <Field label="Kategori" required>
              <select name="category" className={controlClass}>{Object.entries(docLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
            </Field>
            <Field label="Pemilik" required><Input name="owner" required /></Field>
            <Field label="Kedaluwarsa"><Input type="date" name="expires" /></Field>
            <Button type="submit">Simpan</Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function ApprovalsPage({ history = false }: { history?: boolean }) {
  const { session } = useSession();
  const { data, can, decideApproval } = useWorkspace();
  const [box, setBox] = React.useState<"queue" | "mine">("queue");
  const [active, setActive] = React.useState<(typeof data.approvals)[number] | null>(null);
  const { current, open, close } = useOpen<"approval">();
  const [note, setNote] = React.useState("");
  const rows = data.approvals.filter((item) => {
    if (history) return item.status !== "pending";
    if (box === "mine") return item.requesterName === session?.name && item.status === "pending";
    const workflow = data.workflows.find((entry) => entry.id === item.workflowId);
    const stepRole = workflow?.steps[item.currentStep]?.role;
    return item.status === "pending" && (session?.role === "super_admin" || session?.role === "director" || stepRole === session?.role);
  });
  return (
    <div className="grid gap-3">
      {!history ? (
        <div className="flex gap-2">
          <Button type="button" size="sm" variant={box === "queue" ? "default" : "outline"} onClick={() => setBox("queue")}>Perlu saya tinjau</Button>
          <Button type="button" size="sm" variant={box === "mine" ? "default" : "outline"} onClick={() => setBox("mine")}>Pengajuan saya</Button>
        </div>
      ) : null}
      <DataTable
        rows={rows}
        getRowId={(row) => row.id}
        onRowClick={(row) => { setActive(row); open("approval"); }}
        getSearchText={(row) => `${row.title} ${row.requesterName} ${row.summary}`}
        emptyTitle={history ? "Belum ada riwayat" : "Kotak masuk kosong"}
        emptyDescription="Pengajuan yang cocok dengan filter akan muncul di sini."
        columns={[
          { id: "title", header: "Pengajuan", cell: (row) => row.title },
          { id: "who", header: "Pemohon", cell: (row) => row.requesterName },
          { id: "module", header: "Modul", cell: (row) => row.module },
          { id: "amount", header: "Nilai", align: "right", sortValue: (row) => row.amount ?? 0, exportValue: (row) => String(row.amount ?? ""), cell: (row) => row.amount ? formatIdr(row.amount) : "—" },
          { id: "when", header: "Diajukan", sortable: true, sortValue: (row) => row.submittedAt, cell: (row) => formatDateTime(row.submittedAt) },
          { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
        ]}
      />
      <Sheet open={current === "approval"} onOpenChange={(next) => { if (!next) { close("approval"); setActive(null); } }}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader><SheetTitle>{active?.title}</SheetTitle></SheetHeader>
          {active ? (
            <div className="grid gap-3 px-4 text-sm">
              <p>{active.summary}</p>
              <p className="text-muted-foreground">{active.requesterName} · {active.module}</p>
              {active.amount ? <p className="font-medium tabular-nums">{formatIdr(active.amount)}</p> : null}
              <ol className="grid gap-2 border-l border-border pl-3">
                {active.timeline.map((item) => (
                  <li key={item.id}>
                    <p className="font-medium">{item.actor} · {item.action}</p>
                    <p className="text-xs text-muted-foreground">{formatDateTime(item.at)}{item.note ? ` · ${item.note}` : ""}</p>
                  </li>
                ))}
              </ol>
              {active.status === "pending" && can("approvals", "approve") && box === "queue" ? (
                <form className="grid gap-2" onSubmit={(event) => event.preventDefault()}>
                  <Field label="Catatan"><Textarea value={note} onChange={(event) => setNote(event.target.value)} /></Field>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" onClick={() => { decideApproval(active.id, "approve", note); close("approval"); setActive(null); setNote(""); }}>Setujui</Button>
                    <Button type="button" variant="outline" onClick={() => { decideApproval(active.id, "revision", note); close("approval"); setActive(null); setNote(""); }}>Minta revisi</Button>
                    <Button type="button" variant="destructive" onClick={() => { decideApproval(active.id, "reject", note); close("approval"); setActive(null); setNote(""); }}>Tolak</Button>
                  </div>
                </form>
              ) : null}
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}

const reports = [
  { id: "finance", label: "Keuangan" },
  { id: "hr", label: "SDM" },
  { id: "inventory", label: "Inventaris" },
  { id: "procurement", label: "Pengadaan" },
  { id: "sales", label: "Penjualan" },
  { id: "project", label: "Proyek" },
  { id: "asset", label: "Aset" },
] as const;

export function ReportsPage() {
  const { data } = useWorkspace();
  const [kind, setKind] = React.useState<(typeof reports)[number]["id"]>("finance");
  const table = React.useMemo(() => {
    if (kind === "finance") return { headers: ["Nomor", "Uraian", "Nilai"], rows: data.transactions.map((item) => [item.number, item.description, formatIdr(item.amount)]) };
    if (kind === "hr") return { headers: ["Nomor", "Nama", "Status"], rows: data.employees.filter((item) => !item.deletedAt).map((item) => [item.employeeNumber, `${item.firstName} ${item.lastName}`, item.employmentStatus]) };
    if (kind === "inventory") return { headers: ["SKU", "Produk", "Stok"], rows: data.products.map((item) => [item.sku, item.name, String(data.stock.filter((row) => row.productId === item.id).reduce((sum, row) => sum + row.quantity, 0))]) };
    if (kind === "procurement") return { headers: ["Nomor", "Status", "Nilai"], rows: data.purchaseOrders.map((item) => [item.number, item.status, formatIdr(item.total)]) };
    if (kind === "sales") return { headers: ["Nomor", "Status", "Nilai"], rows: data.salesOrders.map((item) => [item.number, item.status, formatIdr(item.total)]) };
    if (kind === "project") return { headers: ["Kode", "Nama", "Progres"], rows: data.projects.map((item) => [item.code, item.name, `${item.progress}%`]) };
    return { headers: ["Kode", "Nama", "Nilai"], rows: data.assets.map((item) => [item.code, item.name, formatIdr(item.cost)]) };
  }, [data, kind]);
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-2">
        {reports.map((item) => (
          <Button key={item.id} type="button" size="sm" variant={kind === item.id ? "default" : "outline"} onClick={() => setKind(item.id)}>{item.label}</Button>
        ))}
      </div>
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => exportCsv(`laporan-${kind}.csv`, table.headers, table.rows)}>CSV</Button>
        <Button type="button" variant="outline" size="sm" onClick={() => exportExcel(`laporan-${kind}.xls`, table.headers, table.rows)}>Excel</Button>
        <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>PDF</Button>
      </div>
      <article className={cn(panelClass, "overflow-x-auto p-4")}>
        <table className="w-full text-sm">
          <thead><tr>{table.headers.map((header) => <th key={header} className="border-b border-border px-2 py-2 text-left font-medium">{header}</th>)}</tr></thead>
          <tbody>{table.rows.map((row) => <tr key={row.join("-")}>{row.map((cell) => <td key={cell} className="border-b border-border px-2 py-2">{cell}</td>)}</tr>)}</tbody>
        </table>
      </article>
      <IllustrativeNote />
    </div>
  );
}

export function CompanyPage() {
  const { data, can, updateCompany } = useWorkspace();
  return (
    <form
      className={cn(panelClass, "grid max-w-2xl gap-3 p-4 md:grid-cols-2")}
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        updateCompany({
          name: String(form.get("name")),
          legalName: String(form.get("legal")),
          npwp: String(form.get("npwp")),
          email: String(form.get("email")),
          phone: String(form.get("phone")),
          address: String(form.get("address")),
          city: String(form.get("city")),
        });
      }}
    >
      <Field label="Nama singkat" required><Input name="name" required defaultValue={data.company.name} disabled={!can("settings", "manage")} /></Field>
      <Field label="Nama hukum" required><Input name="legal" required defaultValue={data.company.legalName} disabled={!can("settings", "manage")} /></Field>
      <Field label="NPWP" required><Input name="npwp" required defaultValue={data.company.npwp} disabled={!can("settings", "manage")} /></Field>
      <Field label="Email" required><Input name="email" type="email" required defaultValue={data.company.email} disabled={!can("settings", "manage")} /></Field>
      <Field label="Telepon" required><Input name="phone" required defaultValue={data.company.phone} disabled={!can("settings", "manage")} /></Field>
      <Field label="Kota" required><Input name="city" required defaultValue={data.company.city} disabled={!can("settings", "manage")} /></Field>
      <Field label="Alamat" required><Input name="address" required defaultValue={data.company.address} disabled={!can("settings", "manage")} /></Field>
      <Field label="Zona waktu"><Input value={data.company.timezone} readOnly /></Field>
      <Field label="Mata uang"><Input value="IDR (Rp)" readOnly /></Field>
      {can("settings", "manage") ? <div className="md:col-span-2"><Button type="submit">Simpan profil</Button></div> : null}
    </form>
  );
}

export function UsersPage() {
  const { data, can, setUserRole, setUserStatus } = useWorkspace();
  return (
    <DataTable
      rows={data.users}
      getRowId={(row) => row.id}
      getSearchText={(row) => `${row.name} ${row.email} ${row.department}`}
      columns={[
        { id: "name", header: "Nama", cell: (row) => row.name },
        { id: "email", header: "Email", cell: (row) => row.email },
        { id: "dept", header: "Departemen", cell: (row) => row.department },
        {
          id: "role", header: "Peran", cell: (row) => can("settings", "manage") ? (
            <select className={controlClass} value={row.role} aria-label={`Peran ${row.name}`} onChange={(event) => setUserRole(row.id, event.target.value as RoleId)}>
              {(Object.keys(ROLE_LABEL) as RoleId[]).map((role) => <option key={role} value={role}>{ROLE_LABEL[role]}</option>)}
            </select>
          ) : ROLE_LABEL[row.role]
        },
        {
          id: "status", header: "Status", cell: (row) => can("settings", "manage") ? (
            <select className={controlClass} value={row.status} aria-label={`Status ${row.name}`} onChange={(event) => setUserStatus(row.id, event.target.value as typeof row.status)}>
              <option value="active">Aktif</option>
              <option value="invited">Diundang</option>
              <option value="disabled">Nonaktif</option>
            </select>
          ) : <StatusBadge value={row.status} />
        },
      ]}
    />
  );
}

export function RolesPage() {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {(Object.keys(ROLE_LABEL) as RoleId[]).map((role) => (
        <article key={role} className={cn(panelClass, "p-4")}>
          <h2 className="font-medium">{ROLE_LABEL[role]}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{ROLE_SUMMARY[role]}</p>
        </article>
      ))}
    </div>
  );
}

export function PermissionsPage() {
  const { data, can, togglePermission } = useWorkspace();
  const editable = can("settings", "manage");
  return (
    <div className={cn(panelClass, "overflow-x-auto p-3")}>
      <table className="w-full min-w-190 text-xs">
        <thead>
          <tr>
            <th className="p-2 text-left">Peran / modul</th>
            {MODULES.map((item) => <th key={item.id} className="p-2 text-left font-medium">{item.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {(Object.keys(ROLE_LABEL) as RoleId[]).map((role) => (
            <tr key={role} className="border-t border-border align-top">
              <th className="p-2 text-left font-medium">{ROLE_LABEL[role]}</th>
              {MODULES.map((module) => (
                <td key={module.id} className="p-2">
                  <div className="grid gap-1">
                    {ALL_ACTIONS.map((action) => {
                      const checked = role === "super_admin" || (data.permissions[role]?.[module.id] ?? []).includes(action);
                      return (
                        <label key={action} className="flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={!editable || role === "super_admin"}
                            onChange={() => togglePermission(role, module.id as ModuleId, action as Action)}
                            aria-label={`${ROLE_LABEL[role]} ${module.label} ${ACTION_LABEL[action]}`}
                          />
                          {ACTION_LABEL[action]}
                        </label>
                      );
                    })}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function WorkflowsPage() {
  const { data, can, updateWorkflow } = useWorkspace();
  const editable = can("settings", "manage");
  return (
    <div className="grid gap-4">
      {data.workflows.map((workflow) => (
        <article key={workflow.id} className={cn(panelClass, "p-4")}>
          <h2 className="font-medium">{workflow.name}</h2>
          <p className="text-xs text-muted-foreground">{workflow.module}</p>
          <ol className="mt-3 grid gap-2">
            {workflow.steps.map((step, index) => (
              <li key={step.id} className="flex flex-wrap items-center gap-2 text-sm">
                <span className="grid size-6 place-items-center rounded-full bg-blue-50 text-xs text-[#2563EB]">{index + 1}</span>
                <select
                  className={cn(controlClass, "w-auto")}
                  value={step.role}
                  disabled={!editable}
                  aria-label={`Peran langkah ${index + 1}`}
                  onChange={(event) => {
                    const role = event.target.value as RoleId;
                    updateWorkflow({
                      ...workflow,
                      steps: workflow.steps.map((item) => item.id === step.id ? { ...item, role, name: ROLE_LABEL[role] } : item),
                    });
                  }}
                >
                  {(Object.keys(ROLE_LABEL) as RoleId[]).map((role) => <option key={role} value={role}>{ROLE_LABEL[role]}</option>)}
                </select>
                {editable ? (
                  <Button type="button" size="sm" variant="outline" onClick={() => updateWorkflow({ ...workflow, steps: workflow.steps.filter((item) => item.id !== step.id) })}>Hapus</Button>
                ) : null}
              </li>
            ))}
          </ol>
          {editable ? (
            <Button
              type="button"
              className="mt-3"
              variant="outline"
              size="sm"
              onClick={() => updateWorkflow({ ...workflow, steps: [...workflow.steps, { id: uid("st"), role: "manager", name: "Manajer" }] })}
            >
              Tambah langkah
            </Button>
          ) : null}
        </article>
      ))}
    </div>
  );
}

export function PreferencesPage() {
  const { data, updatePreferences, resetDemo } = useWorkspace();
  const { theme, setTheme } = useTheme();
  return (
    <form
      className={cn(panelClass, "grid max-w-xl gap-3 p-4")}
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        updatePreferences({
          fiscalYearStart: Number(form.get("fiscal")),
          emailApprovals: form.get("approvals") === "on",
          emailHr: form.get("hr") === "on",
          compactTables: form.get("compact") === "on",
        });
        const nextTheme = String(form.get("theme"));
        if (nextTheme === "system" || nextTheme === "light" || nextTheme === "dark") setTheme(nextTheme);
      }}
    >
      <Field label="Awal tahun fiskal">
        <select name="fiscal" className={controlClass} defaultValue={data.preferences.fiscalYearStart}>
          {Array.from({ length: 12 }, (_, index) => <option key={index + 1} value={index + 1}>Bulan {index + 1}</option>)}
        </select>
      </Field>
      <Field label="Tema">
        <select key={theme} name="theme" className={controlClass} defaultValue={theme}>
          <option value="system">Ikuti perangkat</option>
          <option value="light">Terang</option>
          <option value="dark">Gelap</option>
        </select>
      </Field>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="approvals" defaultChecked={data.preferences.emailApprovals} /> Notifikasi persetujuan</label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="hr" defaultChecked={data.preferences.emailHr} /> Notifikasi SDM</label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="compact" defaultChecked={data.preferences.compactTables} /> Tabel lebih rapat</label>
      <div className="flex gap-2">
        <Button type="submit">Simpan preferensi</Button>
        <Button type="button" variant="outline" onClick={resetDemo}>Reset data demo</Button>
      </div>
    </form>
  );
}
