"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { formatDate, formatIdr, formatPercent, uid } from "@/lib/format";
import { useWorkspace } from "@/context/workspace.context";
import { DataTable } from "@/components/erp/data-table";
import { useHeading } from "@/components/erp/shell";
import { Field, StatusBadge, controlClass, panelClass } from "@/components/erp/ui";
import type { Project, Task } from "@/types/erp";
import { cn } from "@/lib/utils";

const taskStatuses: { id: Task["status"]; label: string }[] = [
  { id: "todo", label: "Belum mulai" },
  { id: "in_progress", label: "Berjalan" },
  { id: "in_review", label: "Ditinjau" },
  { id: "completed", label: "Selesai" },
  { id: "cancelled", label: "Dibatalkan" },
];

export function ProjectsPage() {
  const router = useRouter();
  const { data, can, saveProject } = useWorkspace();
  const [open, setOpen] = React.useState(false);
  return (
    <div className="grid gap-3">
      {can("projects", "create") ? <div><Button type="button" onClick={() => setOpen(true)}>Proyek baru</Button></div> : null}
      <DataTable
        rows={data.projects}
        getRowId={(row) => row.id}
        onRowClick={(row) => router.push(`/projects/${row.id}`)}
        getSearchText={(row) => `${row.code} ${row.name} ${row.manager}`}
        columns={[
          { id: "code", header: "Kode", cell: (row) => row.code },
          { id: "name", header: "Proyek", cell: (row) => row.name },
          { id: "mgr", header: "Manajer", cell: (row) => row.manager },
          { id: "end", header: "Selesai", sortable: true, sortValue: (row) => row.endDate, cell: (row) => formatDate(row.endDate) },
          { id: "budget", header: "Anggaran", align: "right", sortValue: (row) => row.budget, exportValue: (row) => String(row.budget), cell: (row) => formatIdr(row.budget, true) },
          { id: "progress", header: "Progres", align: "right", sortValue: (row) => row.progress, cell: (row) => formatPercent(row.progress) },
          { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
        ]}
      />
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent>
          <SheetHeader><SheetTitle>Proyek baru</SheetTitle></SheetHeader>
          <form
            className="grid gap-3 px-4"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const project: Project = {
                id: uid("prj"),
                code: `PRJ-${data.projects.length + 20}`,
                name: String(form.get("name")),
                client: String(form.get("client")),
                manager: String(form.get("manager")),
                startDate: String(form.get("start")),
                endDate: String(form.get("end")),
                budget: Number(form.get("budget")),
                spent: 0,
                progress: 0,
                status: "planned",
              };
              saveProject(project, true);
              setOpen(false);
              router.push(`/projects/${project.id}`);
            }}
          >
            <Field label="Nama" required><Input name="name" required /></Field>
            <Field label="Klien" required><Input name="client" required defaultValue="Internal" /></Field>
            <Field label="Manajer" required><Input name="manager" required /></Field>
            <Field label="Mulai" required><Input type="date" name="start" required defaultValue="2026-12-04" /></Field>
            <Field label="Selesai" required><Input type="date" name="end" required defaultValue="2027-03-31" /></Field>
            <Field label="Anggaran" required><Input type="number" name="budget" required min={0} /></Field>
            <Button type="submit">Simpan</Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function ProjectDetailPage({ id }: { id: string }) {
  const { data, moveTask } = useWorkspace();
  const project = data.projects.find((item) => item.id === id);
  const [drag, setDrag] = React.useState<string | null>(null);
  const [view, setView] = React.useState<"kanban" | "list" | "calendar">("kanban");
  useHeading(project?.name ?? "Proyek tidak ditemukan", project?.code);
  if (!project) return <p className="text-sm text-muted-foreground">Proyek tidak ditemukan.</p>;
  const tasks = data.tasks.filter((item) => item.projectId === id);
  const milestones = data.milestones.filter((item) => item.projectId === id);
  return (
    <div className="grid gap-4">
      <div className="grid gap-3 md:grid-cols-4">
        <article className={cn(panelClass, "p-4 text-sm")}><p className="text-muted-foreground">Anggaran</p><p className="text-xl font-semibold">{formatIdr(project.budget, true)}</p></article>
        <article className={cn(panelClass, "p-4 text-sm")}><p className="text-muted-foreground">Terpakai</p><p className="text-xl font-semibold">{formatIdr(project.spent, true)}</p></article>
        <article className={cn(panelClass, "p-4 text-sm")}><p className="text-muted-foreground">Progres</p><p className="text-xl font-semibold">{project.progress}%</p></article>
        <article className={cn(panelClass, "p-4 text-sm")}><p className="text-muted-foreground">Manajer</p><p className="text-xl font-semibold">{project.manager}</p></article>
      </div>
      <div className="flex gap-2">
        {(["kanban", "list", "calendar"] as const).map((item) => (
          <Button key={item} type="button" size="sm" variant={view === item ? "default" : "outline"} onClick={() => setView(item)}>
            {item === "kanban" ? "Papan" : item === "list" ? "Daftar" : "Kalender"}
          </Button>
        ))}
      </div>
      {view === "kanban" ? (
        <div className="flex gap-3 overflow-x-auto">
          {taskStatuses.map((status) => (
            <section key={status.id} className={cn(panelClass, "w-60 shrink-0 p-2")} onDragOver={(event) => event.preventDefault()} onDrop={() => { if (drag) moveTask(drag, status.id); setDrag(null); }}>
              <h2 className="px-1 py-1 text-xs font-medium">{status.label}</h2>
              {tasks.filter((task) => task.status === status.id).map((task) => (
                <article key={task.id} draggable onDragStart={() => setDrag(task.id)} className="mb-2 rounded-xl bg-background p-3 text-sm ring-1 ring-border">
                  <p className="font-medium">{task.title}</p>
                  <p className="text-xs text-muted-foreground">{task.assignee} · {formatDate(task.dueDate)}</p>
                </article>
              ))}
            </section>
          ))}
        </div>
      ) : null}
      {view === "list" ? (
        <DataTable
          rows={tasks}
          getRowId={(row) => row.id}
          getSearchText={(row) => `${row.title} ${row.assignee}`}
          columns={[
            { id: "title", header: "Tugas", cell: (row) => row.title },
            { id: "who", header: "Pelaksana", cell: (row) => row.assignee },
            { id: "due", header: "Jatuh tempo", cell: (row) => formatDate(row.dueDate) },
            { id: "status", header: "Status", cell: (row) => (
              <select className={controlClass} value={row.status} aria-label={`Status ${row.title}`} onChange={(event) => moveTask(row.id, event.target.value as Task["status"])}>
                {taskStatuses.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
            ) },
          ]}
        />
      ) : null}
      {view === "calendar" ? (
        <article className={cn(panelClass, "p-4 text-sm")}>
          <h2 className="mb-2 font-medium">Tonggak dan tenggat</h2>
          {[...milestones.map((item) => ({ date: item.date, label: item.name, done: item.done })), ...tasks.map((item) => ({ date: item.dueDate, label: item.title, done: item.status === "completed" }))].sort((a, b) => a.date.localeCompare(b.date)).map((item) => (
            <p key={item.label} className="flex justify-between border-b border-border py-2">
              <span>{item.label}</span>
              <span>{formatDate(item.date)} · {item.done ? "Selesai" : "Terbuka"}</span>
            </p>
          ))}
        </article>
      ) : null}
    </div>
  );
}
