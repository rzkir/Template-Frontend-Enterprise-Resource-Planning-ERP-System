"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatDate, formatIdr, uid } from "@/lib/format";
import { useSession } from "@/context/session.context";
import { useWorkspace } from "@/context/workspace.context";
import { useLabels } from "@/components/erp/labels";
import { DataTable } from "@/components/helper/table.helper";
import { useHeading } from "@/components/erp/shell";
import { useOpen } from "@/hooks/service";
import { Field, IllustrativeNote, StatusBadge, controlClass, panelClass } from "@/components/erp/ui";
import { cn } from "@/lib/utils";

export function EmployeesPage() {
  const router = useRouter();
  const { session } = useSession();
  const { data, can, archiveEmployee } = useWorkspace();
  const labels = useLabels();
  const [confirm, setConfirm] = React.useState<Employee[]>([]);
  const { current, open, close, setOpen } = useOpen<"confirm">();
  const rows = data.employees.filter((item) => {
    if (session?.role === "employee") return item.id === session.employeeId;
    return true;
  });

  return (
    <div className="grid gap-3">
      {can("hr", "create") ? (
        <div>
          <Button type="button" onClick={() => router.push("/hr/employees/new")}>
            Tambah karyawan
          </Button>
        </div>
      ) : null}
      <DataTable
        rows={rows}
        getRowId={(row) => row.id}
        filename="karyawan"
        selectable={can("hr", "delete")}
        bulkActions={can("hr", "delete") ? [{ label: "Arsipkan", onClick: (rows) => { setConfirm(rows); open("confirm"); } }] : []}
        onRowClick={(row) => router.push(`/hr/employees/${row.id}`)}
        getSearchText={(row) => `${row.firstName} ${row.lastName} ${row.employeeNumber} ${row.email}`}
        filters={[
          {
            id: "status",
            label: "Status",
            value: (row) => row.employmentStatus,
            options: [
              { value: "active", label: "Aktif" },
              { value: "inactive", label: "Nonaktif" },
              { value: "terminated", label: "Berakhir" },
            ],
          },
          {
            id: "dept",
            label: "Departemen",
            value: (row) => row.departmentId,
            options: data.departments.map((item) => ({ value: item.id, label: item.name })),
          },
        ]}
        columns={[
          { id: "no", header: "Nomor", sortable: true, sortValue: (row) => row.employeeNumber, exportValue: (row) => row.employeeNumber, cell: (row) => row.employeeNumber },
          { id: "name", header: "Nama", sortable: true, sortValue: (row) => row.firstName, exportValue: (row) => `${row.firstName} ${row.lastName}`, cell: (row) => `${row.firstName} ${row.lastName}` },
          { id: "dept", header: "Departemen", exportValue: (row) => labels.dept(row.departmentId), cell: (row) => labels.dept(row.departmentId) },
          { id: "pos", header: "Jabatan", exportValue: (row) => labels.position(row.positionId), cell: (row) => labels.position(row.positionId) },
          { id: "type", header: "Tipe", exportValue: (row) => row.employmentType, cell: (row) => <StatusBadge value={row.employmentType} /> },
          { id: "status", header: "Status", exportValue: (row) => row.employmentStatus, cell: (row) => <StatusBadge value={row.deletedAt ? "inactive" : row.employmentStatus} /> },
          { id: "join", header: "Bergabung", sortable: true, sortValue: (row) => row.joinDate, exportValue: (row) => row.joinDate, cell: (row) => formatDate(row.joinDate) },
        ]}
      />
      <AlertDialog open={current === "confirm"} onOpenChange={(next) => { setOpen("confirm", next); if (!next) setConfirm([]); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Arsipkan karyawan?</AlertDialogTitle>
            <AlertDialogDescription>{confirm.length} data akan disembunyikan dari operasional, tetapi riwayat tetap ada.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                confirm.forEach((item) => archiveEmployee(item.id));
                close("confirm");
                setConfirm([]);
              }}
            >
              Arsipkan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

const steps = ["Pribadi", "Kepegawaian", "Kontak", "Dokumen", "Tinjau"];

export function NewEmployeePage() {
  const router = useRouter();
  const { data, can, saveEmployee } = useWorkspace();
  const [step, setStep] = React.useState(0);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [form, setForm] = React.useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    birthDate: "",
    gender: "Perempuan",
    departmentId: data.departments[0]?.id ?? "",
    positionId: data.positions[0]?.id ?? "",
    managerId: "",
    employmentType: "permanent" as Employee["employmentType"],
    employmentStatus: "active" as Employee["employmentStatus"],
    joinDate: "2026-12-04",
    contractEnd: "",
    address: "",
    emergencyName: "",
    emergencyPhone: "",
    basicSalary: "8000000",
    documentName: "",
  });
  const number = `EMP-2026-${String(data.employees.length + 1).padStart(3, "0")}`;

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function validate() {
    const next: Record<string, string> = {};
    if (step === 0) {
      if (!form.firstName.trim()) next.firstName = "Nama depan wajib diisi.";
      if (!form.lastName.trim()) next.lastName = "Nama belakang wajib diisi.";
      if (!form.email.includes("@")) next.email = "Email belum valid.";
      if (form.phone.trim().length < 8) next.phone = "Nomor telepon terlalu pendek.";
    }
    if (step === 1) {
      if (!form.departmentId) next.departmentId = "Pilih departemen.";
      if (!form.joinDate) next.joinDate = "Tanggal masuk wajib diisi.";
      if (Number(form.basicSalary) <= 0) next.basicSalary = "Gaji pokok harus lebih dari nol.";
    }
    if (step === 2 && !form.emergencyName.trim()) next.emergencyName = "Nama kontak darurat wajib diisi.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function submit() {
    if (!can("hr", "create")) return;
    const now = new Date().toISOString();
    const employee: Employee = {
      id: uid("emp"),
      employeeNumber: number,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      departmentId: form.departmentId,
      positionId: form.positionId,
      managerId: form.managerId || undefined,
      employmentType: form.employmentType,
      employmentStatus: form.employmentStatus,
      joinDate: form.joinDate,
      contractEnd: form.contractEnd || undefined,
      birthDate: form.birthDate || undefined,
      gender: form.gender,
      address: form.address,
      emergencyName: form.emergencyName,
      emergencyPhone: form.emergencyPhone,
      basicSalary: Number(form.basicSalary),
      documents: form.documentName ? [{ id: uid("doc"), name: form.documentName, category: "Identitas" }] : [],
      createdAt: now,
      updatedAt: now,
    };
    saveEmployee(employee, true);
    router.push(`/hr/employees/${employee.id}`);
  }

  return (
    <div className={cn(panelClass, "mx-auto max-w-3xl p-4 md:p-6")}>
      <ol className="mb-6 grid grid-cols-5 gap-2">
        {steps.map((label, index) => (
          <li key={label} className="text-center text-[11px]">
            <span className={cn("mx-auto mb-1 grid size-6 place-items-center rounded-full", index <= step ? "bg-[#2563EB] text-white" : "bg-muted")}>{index + 1}</span>
            {label}
          </li>
        ))}
      </ol>
      <div className="grid gap-3 md:grid-cols-2">
        {step === 0 ? (
          <>
            <Field label="Nama depan" required error={errors.firstName}><Input value={form.firstName} onChange={(event) => set("firstName", event.target.value)} /></Field>
            <Field label="Nama belakang" required error={errors.lastName}><Input value={form.lastName} onChange={(event) => set("lastName", event.target.value)} /></Field>
            <Field label="Email" required error={errors.email}><Input type="email" value={form.email} onChange={(event) => set("email", event.target.value)} /></Field>
            <Field label="Telepon" required error={errors.phone}><Input value={form.phone} onChange={(event) => set("phone", event.target.value)} /></Field>
            <Field label="Tanggal lahir"><Input type="date" value={form.birthDate} onChange={(event) => set("birthDate", event.target.value)} /></Field>
            <Field label="Jenis kelamin">
              <select className={controlClass} value={form.gender} onChange={(event) => set("gender", event.target.value)}>
                <option>Perempuan</option>
                <option>Laki-laki</option>
              </select>
            </Field>
          </>
        ) : null}
        {step === 1 ? (
          <>
            <Field label="Nomor karyawan"><Input value={number} readOnly /></Field>
            <Field label="Departemen" required error={errors.departmentId}>
              <select className={controlClass} value={form.departmentId} onChange={(event) => set("departmentId", event.target.value)}>
                {data.departments.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </Field>
            <Field label="Jabatan">
              <select className={controlClass} value={form.positionId} onChange={(event) => set("positionId", event.target.value)}>
                {data.positions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </Field>
            <Field label="Atasan">
              <select className={controlClass} value={form.managerId} onChange={(event) => set("managerId", event.target.value)}>
                <option value="">Tidak ada</option>
                {data.employees.map((item) => <option key={item.id} value={item.id}>{item.firstName} {item.lastName}</option>)}
              </select>
            </Field>
            <Field label="Tipe">
              <select className={controlClass} value={form.employmentType} onChange={(event) => set("employmentType", event.target.value as Employee["employmentType"])}>
                <option value="permanent">Tetap</option>
                <option value="contract">Kontrak</option>
                <option value="internship">Magang</option>
              </select>
            </Field>
            <Field label="Status">
              <select className={controlClass} value={form.employmentStatus} onChange={(event) => set("employmentStatus", event.target.value as Employee["employmentStatus"])}>
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
              </select>
            </Field>
            <Field label="Tanggal masuk" required error={errors.joinDate}><Input type="date" value={form.joinDate} onChange={(event) => set("joinDate", event.target.value)} /></Field>
            <Field label="Akhir kontrak"><Input type="date" value={form.contractEnd} onChange={(event) => set("contractEnd", event.target.value)} /></Field>
            <Field label="Gaji pokok" required error={errors.basicSalary}><Input type="number" min={0} value={form.basicSalary} onChange={(event) => set("basicSalary", event.target.value)} /></Field>
          </>
        ) : null}
        {step === 2 ? (
          <>
            <Field label="Alamat"><Textarea value={form.address} onChange={(event) => set("address", event.target.value)} /></Field>
            <Field label="Kontak darurat" required error={errors.emergencyName}><Input value={form.emergencyName} onChange={(event) => set("emergencyName", event.target.value)} /></Field>
            <Field label="Telepon darurat"><Input value={form.emergencyPhone} onChange={(event) => set("emergencyPhone", event.target.value)} /></Field>
          </>
        ) : null}
        {step === 3 ? (
          <Field label="Nama berkas">
            <Input type="file" onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              if (file.size > 2_000_000) {
                setErrors({ documentName: "Ukuran berkas prototipe maksimal 2 MB." });
                return;
              }
              set("documentName", file.name);
              setErrors({});
            }} />
            {errors.documentName ? <span className="text-xs text-rose-600">{errors.documentName}</span> : null}
            <span className="text-xs font-normal text-muted-foreground">{form.documentName || "Berkas hanya dicatat namanya, tidak disimpan ke server."}</span>
          </Field>
        ) : null}
        {step === 4 ? (
          <div className="md:col-span-2 grid gap-1 text-sm">
            <p className="font-medium">{form.firstName} {form.lastName} · {number}</p>
            <p className="text-muted-foreground">{form.email} · {form.phone}</p>
            <p>{data.departments.find((item) => item.id === form.departmentId)?.name} · {formatIdr(Number(form.basicSalary))}</p>
            <p className="text-muted-foreground">Kontak darurat: {form.emergencyName || "—"}</p>
          </div>
        ) : null}
      </div>
      <div className="mt-6 flex justify-between">
        <Button type="button" variant="outline" onClick={() => (step === 0 ? router.push("/hr/employees") : setStep((value) => value - 1))}>
          {step === 0 ? "Batal" : "Kembali"}
        </Button>
        {step < 4 ? (
          <Button type="button" onClick={() => validate() && setStep((value) => value + 1)}>Lanjut</Button>
        ) : (
          <Button type="button" onClick={submit}>Simpan karyawan</Button>
        )}
      </div>
    </div>
  );
}

const tabs = ["Ringkasan", "Pribadi", "Kepegawaian", "Kehadiran", "Cuti", "Penggajian", "Dokumen", "Aktivitas"] as const;

export function EmployeeDetailPage({ id }: { id: string }) {
  const { data, can, saveEmployee, archiveEmployee } = useWorkspace();
  const labels = useLabels();
  const employee = data.employees.find((item) => item.id === id);
  const [tab, setTab] = React.useState<(typeof tabs)[number]>("Ringkasan");
  const { current, open, close, setOpen } = useOpen<"edit">();
  useHeading(employee ? `${employee.firstName} ${employee.lastName}` : "Karyawan tidak ditemukan", employee?.employeeNumber);
  if (!employee) return <p className="text-sm text-muted-foreground">Karyawan tidak ditemukan.</p>;
  const attendance = data.attendance.filter((item) => item.employeeId === id);
  const leaves = data.leaves.filter((item) => item.employeeId === id);
  const payroll = data.payroll.filter((item) => item.employeeId === id);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        {can("hr", "update") ? <Button type="button" variant="outline" onClick={() => open("edit")}>Ubah</Button> : null}
        {can("hr", "delete") ? <Button type="button" variant="destructive" onClick={() => archiveEmployee(id)}>Arsipkan</Button> : null}
      </div>
      <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-border">
        {tabs.map((item) => (
          <button key={item} type="button" role="tab" aria-selected={tab === item} onClick={() => setTab(item)} className={cn("px-3 py-2 text-sm whitespace-nowrap", tab === item ? "border-b-2 border-[#2563EB] font-medium text-[#2563EB]" : "text-muted-foreground")}>
            {item}
          </button>
        ))}
      </div>
      <article className={cn(panelClass, "grid gap-2 p-4 text-sm md:grid-cols-2")}>
        {tab === "Ringkasan" ? (
          <>
            <p>Departemen: {labels.dept(employee.departmentId)}</p>
            <p>Jabatan: {labels.position(employee.positionId)}</p>
            <p>Atasan: {labels.person(employee.managerId)}</p>
            <p>Status: <StatusBadge value={employee.employmentStatus} /></p>
            <p>Masuk: {formatDate(employee.joinDate)}</p>
            <p>Gaji pokok: {formatIdr(employee.basicSalary)}</p>
          </>
        ) : null}
        {tab === "Pribadi" ? (
          <>
            <p>Email: {employee.email}</p>
            <p>Telepon: {employee.phone}</p>
            <p>Jenis kelamin: {employee.gender}</p>
            <p>Lahir: {employee.birthDate ? formatDate(employee.birthDate) : "—"}</p>
            <p>Alamat: {employee.address}</p>
            <p>Darurat: {employee.emergencyName} · {employee.emergencyPhone}</p>
          </>
        ) : null}
        {tab === "Kepegawaian" ? (
          <>
            <p>Tipe: <StatusBadge value={employee.employmentType} /></p>
            <p>Kontrak berakhir: {employee.contractEnd ? formatDate(employee.contractEnd) : "—"}</p>
            <p>Dibuat: {formatDate(employee.createdAt)}</p>
            <p>Diperbarui: {formatDate(employee.updatedAt)}</p>
          </>
        ) : null}
        {tab === "Kehadiran" ? <div className="md:col-span-2">{attendance.length === 0 ? "Belum ada absensi." : attendance.slice(0, 8).map((item) => <p key={item.id}>{formatDate(item.date)} · <StatusBadge value={item.status} /> · {item.checkIn ?? "—"}–{item.checkOut ?? "—"}</p>)}</div> : null}
        {tab === "Cuti" ? <div className="md:col-span-2">{leaves.length === 0 ? "Belum ada cuti." : leaves.map((item) => <p key={item.id}>{formatDate(item.startDate)} · {item.days} hari · <StatusBadge value={item.status} /></p>)}</div> : null}
        {tab === "Penggajian" ? <div className="md:col-span-2">{payroll.map((item) => <p key={item.id}>{item.period}: bersih {formatIdr(item.net)} · <StatusBadge value={item.status} /></p>)}<IllustrativeNote>Slip ini pratinjau. Pencairan gaji tidak dilakukan di frontend.</IllustrativeNote></div> : null}
        {tab === "Dokumen" ? <div className="md:col-span-2">{employee.documents.map((item) => <p key={item.id}>{item.name} · {item.category}</p>)}</div> : null}
        {tab === "Aktivitas" ? <div className="md:col-span-2">{data.activities.filter((item) => item.target.includes(employee.employeeNumber) || item.description.includes(employee.firstName)).map((item) => <p key={item.id}>{formatDate(item.at)} · {item.actor} {item.action}</p>)}{data.activities.filter((item) => item.description.includes(employee.firstName)).length === 0 ? <p>Karyawan dibuat pada {formatDate(employee.createdAt)}.</p> : null}</div> : null}
      </article>
      <Sheet open={current === "edit"} onOpenChange={(next) => setOpen("edit", next)}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader><SheetTitle>Ubah karyawan</SheetTitle></SheetHeader>
          <form
            className="grid gap-3 px-4"
            onSubmit={(event) => {
              event.preventDefault();
              const formData = new FormData(event.currentTarget);
              saveEmployee({ ...employee, phone: String(formData.get("phone")), address: String(formData.get("address")), employmentStatus: String(formData.get("status")) as Employee["employmentStatus"], updatedAt: new Date().toISOString() }, false);
              close("edit");
            }}
          >
            <Field label="Telepon"><Input name="phone" defaultValue={employee.phone} /></Field>
            <Field label="Alamat"><Textarea name="address" defaultValue={employee.address} /></Field>
            <Field label="Status">
              <select name="status" className={controlClass} defaultValue={employee.employmentStatus}>
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
                <option value="terminated">Berakhir</option>
              </select>
            </Field>
            <Button type="submit">Simpan</Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function DepartmentsPage() {
  const { data, can, saveDepartment } = useWorkspace();
  const labels = useLabels();
  const { current, open, close, setOpen } = useOpen<"department">();
  const [edit, setEdit] = React.useState<Department | null>(null);
  return (
    <div className="grid gap-3">
      {can("hr", "create") ? <div><Button type="button" onClick={() => { setEdit(null); open("department"); }}>Tambah departemen</Button></div> : null}
      <DataTable
        rows={data.departments}
        getRowId={(row) => row.id}
        onRowClick={(row) => { setEdit(row); open("department"); }}
        getSearchText={(row) => `${row.name} ${row.code}`}
        columns={[
          { id: "code", header: "Kode", sortable: true, sortValue: (row) => row.code, cell: (row) => row.code },
          { id: "name", header: "Nama", sortable: true, sortValue: (row) => row.name, cell: (row) => row.name },
          { id: "head", header: "Kepala", cell: (row) => labels.person(row.headId) },
          { id: "parent", header: "Induk", cell: (row) => labels.dept(row.parentId) },
          { id: "people", header: "Karyawan", align: "right", sortValue: (row) => data.employees.filter((item) => item.departmentId === row.id && !item.deletedAt).length, cell: (row) => data.employees.filter((item) => item.departmentId === row.id && !item.deletedAt).length },
          { id: "budget", header: "Anggaran", align: "right", sortValue: (row) => row.budget, exportValue: (row) => String(row.budget), cell: (row) => formatIdr(row.budget) },
          { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
        ]}
      />
      <Sheet open={current === "department"} onOpenChange={(next) => setOpen("department", next)}>
        <SheetContent>
          <SheetHeader><SheetTitle>{edit ? "Ubah departemen" : "Departemen baru"}</SheetTitle></SheetHeader>
          <form
            className="grid gap-3 px-4"
            onSubmit={(event) => {
              event.preventDefault();
              const formData = new FormData(event.currentTarget);
              const department: Department = {
                id: edit?.id ?? uid("dept"),
                name: String(formData.get("name")),
                code: String(formData.get("code")),
                headId: String(formData.get("head") || "") || undefined,
                parentId: String(formData.get("parent") || "") || undefined,
                budget: Number(formData.get("budget")),
                status: String(formData.get("status")) as Department["status"],
              };
              if (!department.name || !department.code) return;
              saveDepartment(department, !edit);
              close("department");
            }}
          >
            <Field label="Nama" required><Input name="name" required defaultValue={edit?.name} /></Field>
            <Field label="Kode" required><Input name="code" required defaultValue={edit?.code} /></Field>
            <Field label="Kepala">
              <select name="head" className={controlClass} defaultValue={edit?.headId ?? ""}>
                <option value="">Belum ditetapkan</option>
                {data.employees.map((item) => <option key={item.id} value={item.id}>{item.firstName} {item.lastName}</option>)}
              </select>
            </Field>
            <Field label="Induk">
              <select name="parent" className={controlClass} defaultValue={edit?.parentId ?? ""}>
                <option value="">Tidak ada</option>
                {data.departments.filter((item) => item.id !== edit?.id).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </Field>
            <Field label="Anggaran" required><Input name="budget" type="number" required defaultValue={edit?.budget ?? 0} /></Field>
            <Field label="Status">
              <select name="status" className={controlClass} defaultValue={edit?.status ?? "active"}>
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
              </select>
            </Field>
            <Button type="submit">Simpan</Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function AttendancePage() {
  const { session } = useSession();
  const { data, can, checkIn, checkOut, requestCorrection } = useWorkspace();
  const labels = useLabels();
  const [day, setDay] = React.useState("2026-12-04");
  const [note, setNote] = React.useState("");
  const mine = data.attendance.find((item) => item.employeeId === session?.employeeId && item.date === "2026-12-04");
  const days = Array.from({ length: 31 }, (_, index) => index + 1);
  return (
    <div className="grid gap-4 xl:grid-cols-[280px_1fr]">
      <article className={cn(panelClass, "p-4")}>
        <h2 className="text-sm font-medium">Desember 2026</h2>
        <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs">
          {["S", "S", "R", "K", "J", "S", "M"].map((item, index) => <span key={index} className="text-muted-foreground">{item}</span>)}
          {Array.from({ length: 1 }).map((_, index) => <span key={`pad-${index}`} />)}
          {days.map((item) => {
            const iso = `2026-12-${String(item).padStart(2, "0")}`;
            const marked = data.attendance.some((row) => row.date === iso);
            return (
              <button key={item} type="button" onClick={() => setDay(iso)} className={cn("rounded-md py-1", day === iso && "bg-[#2563EB] text-white", marked && day !== iso && "bg-blue-50 text-[#2563EB]")}>
                {item}
              </button>
            );
          })}
        </div>
        {session?.employeeId && can("hr", "create") ? (
          <div className="mt-4 grid gap-2">
            <Button type="button" onClick={() => checkIn(session.employeeId!)} disabled={Boolean(mine?.checkIn)}>Check-in</Button>
            <Button type="button" variant="outline" onClick={() => checkOut(session.employeeId!)} disabled={!mine?.checkIn || Boolean(mine?.checkOut)}>Check-out</Button>
            <p className="text-xs text-muted-foreground">Hari ini: {mine?.checkIn ?? "belum masuk"} – {mine?.checkOut ?? "belum pulang"}</p>
          </div>
        ) : null}
        <form
          className="mt-3 grid gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!session?.employeeId) return;
            requestCorrection(session.employeeId, day, note);
            setNote("");
          }}
        >
          <Field label="Koreksi absensi"><Textarea value={note} onChange={(event) => setNote(event.target.value)} required placeholder="Jelaskan selisih jam" /></Field>
          <Button type="submit" variant="outline" disabled={!note.trim()}>Ajukan koreksi</Button>
        </form>
      </article>
      <DataTable
        rows={data.attendance.filter((item) => item.date === day)}
        getRowId={(row) => row.id}
        getSearchText={(row) => labels.person(row.employeeId)}
        columns={[
          { id: "name", header: "Karyawan", cell: (row) => labels.person(row.employeeId) },
          { id: "in", header: "Masuk", cell: (row) => row.checkIn ?? "—" },
          { id: "out", header: "Pulang", cell: (row) => row.checkOut ?? "—" },
          { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
        ]}
        emptyTitle="Tidak ada absensi"
        emptyDescription="Pilih tanggal lain atau catat check-in."
      />
    </div>
  );
}

export function LeavePage() {
  const { session } = useSession();
  const { data, can, requestLeave } = useWorkspace();
  const labels = useLabels();
  const [form, setForm] = React.useState({ type: "annual" as const, startDate: "2026-12-18", endDate: "2026-12-18", reason: "" });
  const [error, setError] = React.useState("");
  const balance = data.leaveBalances.find((item) => item.employeeId === session?.employeeId) ?? data.leaveBalances[0];
  const rows = session?.role === "employee" ? data.leaves.filter((item) => item.employeeId === session.employeeId) : data.leaves;
  return (
    <div className="grid gap-4">
      {balance ? (
        <div className="grid gap-3 md:grid-cols-3">
          <article className={cn(panelClass, "p-4 text-sm")}><p className="text-muted-foreground">Cuti tahunan</p><p className="text-2xl font-semibold">{balance.annual - balance.annualUsed}</p><p className="text-xs text-muted-foreground">dari {balance.annual}</p></article>
          <article className={cn(panelClass, "p-4 text-sm")}><p className="text-muted-foreground">Sakit</p><p className="text-2xl font-semibold">{balance.sick - balance.sickUsed}</p></article>
          <article className={cn(panelClass, "p-4 text-sm")}><p className="text-muted-foreground">Khusus</p><p className="text-2xl font-semibold">{balance.special - balance.specialUsed}</p></article>
        </div>
      ) : null}
      {can("hr", "create") ? (
        <form
          className={cn(panelClass, "grid gap-3 p-4 md:grid-cols-4")}
          onSubmit={(event) => {
            event.preventDefault();
            if (!session?.employeeId) return;
            if (!form.reason.trim()) {
              setError("Alasan wajib diisi.");
              return;
            }
            const days = Math.max(1, Math.round((new Date(form.endDate).getTime() - new Date(form.startDate).getTime()) / 86400000) + 1);
            if (Number.isNaN(days)) {
              setError("Rentang tanggal tidak valid.");
              return;
            }
            setError("");
            requestLeave({ employeeId: session.employeeId, type: form.type, startDate: form.startDate, endDate: form.endDate, days, reason: form.reason });
            setForm({ ...form, reason: "" });
          }}
        >
          <Field label="Jenis">
            <select className={controlClass} value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value as typeof form.type })}>
              <option value="annual">Tahunan</option>
              <option value="sick">Sakit</option>
              <option value="special">Khusus</option>
            </select>
          </Field>
          <Field label="Mulai"><Input type="date" value={form.startDate} onChange={(event) => setForm({ ...form, startDate: event.target.value })} /></Field>
          <Field label="Selesai"><Input type="date" value={form.endDate} onChange={(event) => setForm({ ...form, endDate: event.target.value })} /></Field>
          <Field label="Alasan" required error={error}><Input value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} /></Field>
          <div className="md:col-span-4"><Button type="submit">Ajukan cuti</Button></div>
        </form>
      ) : null}
      <DataTable
        rows={rows}
        getRowId={(row) => row.id}
        getSearchText={(row) => `${labels.person(row.employeeId)} ${row.reason}`}
        filters={[{ id: "status", label: "Status", value: (row) => row.status, options: [{ value: "pending", label: "Menunggu" }, { value: "approved", label: "Disetujui" }, { value: "rejected", label: "Ditolak" }, { value: "revision", label: "Revisi" }] }]}
        columns={[
          { id: "who", header: "Karyawan", cell: (row) => labels.person(row.employeeId) },
          { id: "type", header: "Jenis", cell: (row) => <StatusBadge value={row.type} /> },
          { id: "when", header: "Tanggal", cell: (row) => `${formatDate(row.startDate)} – ${formatDate(row.endDate)}` },
          { id: "days", header: "Hari", align: "right", sortValue: (row) => row.days, cell: (row) => row.days },
          { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
        ]}
      />
    </div>
  );
}

export function PayrollPage() {
  const { data } = useWorkspace();
  const labels = useLabels();
  const [period, setPeriod] = React.useState("all");
  const [slip, setSlip] = React.useState<(typeof data.payroll)[number] | null>(null);
  const { current, open, close } = useOpen<"slip">();
  const periods = [...new Set(data.payroll.map((item) => item.period))];
  const rows = data.payroll.filter((item) => period === "all" || item.period === period);
  return (
    <div className="grid gap-3">
      <IllustrativeNote>Penggajian ini pratinjau komponen. Tidak ada pencairan dana atau perhitungan pajak produksi.</IllustrativeNote>
      <select className={cn(controlClass, "w-auto")} aria-label="Periode" value={period} onChange={(event) => setPeriod(event.target.value)}>
        <option value="all">Semua periode</option>
        {periods.map((item) => <option key={item}>{item}</option>)}
      </select>
      <DataTable
        rows={rows}
        getRowId={(row) => row.id}
        onRowClick={(row) => { setSlip(row); open("slip"); }}
        getSearchText={(row) => `${labels.person(row.employeeId)} ${row.period}`}
        columns={[
          { id: "period", header: "Periode", cell: (row) => row.period },
          { id: "who", header: "Karyawan", cell: (row) => labels.person(row.employeeId) },
          { id: "basic", header: "Pokok", align: "right", sortValue: (row) => row.basic, exportValue: (row) => String(row.basic), cell: (row) => formatIdr(row.basic) },
          { id: "allow", header: "Tunjangan", align: "right", exportValue: (row) => String(row.allowance), cell: (row) => formatIdr(row.allowance) },
          { id: "ot", header: "Lembur", align: "right", exportValue: (row) => String(row.overtime), cell: (row) => formatIdr(row.overtime) },
          { id: "ded", header: "Potongan", align: "right", exportValue: (row) => String(row.deduction), cell: (row) => formatIdr(row.deduction) },
          { id: "net", header: "Bersih", align: "right", sortValue: (row) => row.net, exportValue: (row) => String(row.net), cell: (row) => formatIdr(row.net) },
          { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
        ]}
      />
      <Sheet open={current === "slip"} onOpenChange={(next) => { if (!next) { close("slip"); setSlip(null); } }}>
        <SheetContent>
          <SheetHeader><SheetTitle>Pratinjau slip gaji</SheetTitle></SheetHeader>
          {slip ? (
            <div className="grid gap-2 px-4 text-sm">
              <p className="font-medium">{labels.person(slip.employeeId)}</p>
              <p>{slip.period}</p>
              <p>Pokok {formatIdr(slip.basic)}</p>
              <p>Tunjangan {formatIdr(slip.allowance)}</p>
              <p>Lembur {formatIdr(slip.overtime)}</p>
              <p>Potongan {formatIdr(slip.deduction)}</p>
              <p className="text-base font-semibold">Bersih {formatIdr(slip.net)}</p>
              <IllustrativeNote />
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function PerformancePage() {
  const { data } = useWorkspace();
  const labels = useLabels();
  return (
    <DataTable
      rows={data.reviews}
      getRowId={(row) => row.id}
      getSearchText={(row) => `${labels.person(row.employeeId)} ${row.goal} ${row.feedback}`}
      columns={[
        { id: "who", header: "Karyawan", cell: (row) => labels.person(row.employeeId) },
        { id: "period", header: "Periode", cell: (row) => row.period },
        { id: "goal", header: "Sasaran", cell: (row) => row.goal },
        { id: "score", header: "Skor", align: "right", sortable: true, sortValue: (row) => row.score, cell: (row) => row.score || "—" },
        { id: "feedback", header: "Umpan balik", cell: (row) => row.feedback || "—" },
        { id: "reviewer", header: "Penilai", cell: (row) => row.reviewer },
        { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
      ]}
    />
  );
}
