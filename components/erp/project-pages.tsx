"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { formatDate, formatIdr, uid } from "@/lib/format";
import { useWorkspace } from "@/context/workspace.context";
import { DataTable } from "@/components/helper/table.helper";
import { useHeading } from "@/components/erp/shell";
import { useOpen } from "@/hooks/service";
import { Field, StatusBadge } from "@/components/erp/ui";
import { cn } from "@/lib/utils";

const taskStatuses: { id: Task["status"]; label: string }[] = [
  { id: "todo", label: "Belum mulai" },
  { id: "in_progress", label: "Berjalan" },
  { id: "in_review", label: "Ditinjau" },
  { id: "completed", label: "Selesai" },
  { id: "cancelled", label: "Dibatalkan" },
];

const statusDot: Record<Task["status"], string> = {
  todo: "bg-muted-foreground/50",
  in_progress: "bg-blue-500",
  in_review: "bg-amber-500",
  completed: "bg-emerald-500",
  cancelled: "bg-rose-400",
};

function todayIso() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
}

function shortDate(iso: string) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "Asia/Jakarta" }).format(new Date(iso));
}

function Meter({ value, tone = "bg-primary" }: { value: number; tone?: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <div className={cn("h-full rounded-full", tone)} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

function isLate(task: Task, today: string) {
  return task.dueDate < today && task.status !== "completed" && task.status !== "cancelled";
}

export function ProjectsPage() {
  const router = useRouter();
  const { data, can, saveProject } = useWorkspace();
  const { current, open, close, setOpen } = useOpen<"project">();
  return (
    <div className="grid gap-3">
      {can("projects", "create") ? <div><Button type="button" onClick={() => open("project")}>Proyek baru</Button></div> : null}
      <DataTable
        rows={data.projects}
        getRowId={(row) => row.id}
        onRowClick={(row) => router.push(`/dashboard/project/${row.id}`)}
        getSearchText={(row) => `${row.code} ${row.name} ${row.manager}`}
        columns={[
          { id: "code", header: "Kode", cell: (row) => row.code },
          { id: "name", header: "Proyek", cell: (row) => row.name },
          { id: "mgr", header: "Manajer", cell: (row) => row.manager },
          { id: "end", header: "Selesai", sortable: true, sortValue: (row) => row.endDate, cell: (row) => formatDate(row.endDate) },
          { id: "budget", header: "Anggaran", align: "right", sortValue: (row) => row.budget, exportValue: (row) => String(row.budget), cell: (row) => formatIdr(row.budget, true) },
          { id: "progress", header: "Progres", align: "right", sortValue: (row) => row.progress, cell: (row) => `${row.progress}%` },
          { id: "status", header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
        ]}
      />
      <Sheet open={current === "project"} onOpenChange={(next) => setOpen("project", next)}>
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
              close("project");
              router.push(`/dashboard/project/${project.id}`);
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
  const [over, setOver] = React.useState<string | null>(null);
  const [view, setView] = React.useState<"kanban" | "list" | "calendar">("kanban");
  const [hideCancelled, setHideCancelled] = React.useState(true);
  useHeading(project?.name ?? "Proyek tidak ditemukan", project?.code);
  if (!project) return <p className="text-sm text-muted-foreground">Proyek tidak ditemukan.</p>;

  const today = todayIso();
  const tasks = data.tasks.filter((item) => item.projectId === id);
  const milestones = data.milestones.filter((item) => item.projectId === id);
  const done = tasks.filter((task) => task.status === "completed").length;
  const overdue = tasks.filter((task) => isLate(task, today)).length;
  const usedPct = project.budget > 0 ? (project.spent / project.budget) * 100 : 0;
  const budgetTone = usedPct > 100 ? "bg-rose-500" : usedPct > project.progress + 15 ? "bg-amber-500" : "bg-emerald-500";
  const columns = taskStatuses.filter((status) => !(hideCancelled && status.id === "cancelled"));
  const panel = "rounded-xl border border-border bg-card";

  return (
    <div className="grid gap-3">
      <div>
        <p className="text-xs text-muted-foreground">{project.code}</p>
        <h1 className="text-xl font-semibold">{project.name}</h1>
      </div>
      <section className={cn(panel, "grid gap-4 p-3 text-sm sm:grid-cols-2 lg:grid-cols-4")}>
        <div className="grid gap-1.5">
          <div className="flex justify-between">
            <span className="text-xs text-muted-foreground">Progres</span>
            <span className="font-semibold">{project.progress}%</span>
          </div>
          <Meter value={project.progress} />
          <span className="text-xs text-muted-foreground">{done}/{tasks.length} tugas selesai</span>
        </div>
        <div className="grid gap-1.5">
          <div className="flex justify-between">
            <span className="text-xs text-muted-foreground">Anggaran terpakai</span>
            <span className="font-semibold">{Math.round(usedPct)}%</span>
          </div>
          <Meter value={usedPct} tone={budgetTone} />
          <span className="text-xs text-muted-foreground">{formatIdr(project.spent, true)} dari {formatIdr(project.budget, true)}</span>
        </div>
        <div className="grid gap-0.5">
          <span className="text-xs text-muted-foreground">Jadwal</span>
          <span className="font-medium">{formatDate(project.startDate)} – {formatDate(project.endDate)}</span>
          {overdue > 0 ? (
            <span className="text-xs font-medium text-rose-600 dark:text-rose-400">{overdue} tugas lewat tenggat</span>
          ) : (
            <span className="text-xs text-muted-foreground">Tidak ada tugas terlambat</span>
          )}
        </div>
        <div className="grid min-w-0 gap-0.5">
          <span className="text-xs text-muted-foreground">Manajer · Klien</span>
          <span className="truncate font-medium">{project.manager}</span>
          <span className="flex items-center gap-2 text-xs text-muted-foreground">
            {project.client}
            <StatusBadge value={project.status} />
          </span>
        </div>
      </section>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div role="tablist" className="inline-flex rounded-lg bg-muted p-0.5 text-sm">
              {(["kanban", "list", "calendar"] as const).map((item) => (
                <button
                  key={item}
                  role="tab"
                  aria-selected={view === item}
                  type="button"
                  onClick={() => setView(item)}
                  className={cn("rounded-md px-3 py-1 font-medium text-muted-foreground", view === item && "bg-background text-foreground shadow-sm")}
                >
                  {item === "kanban" ? "Papan" : item === "list" ? "Daftar" : "Linimasa"}
                </button>
              ))}
            </div>
            {view === "kanban" ? (
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input type="checkbox" checked={hideCancelled} onChange={(event) => setHideCancelled(event.target.checked)} />
                Sembunyikan dibatalkan
              </label>
            ) : null}
          </div>

          {view === "kanban" ? (
            <div className="grid gap-2 overflow-x-auto pb-1" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(200px, 1fr))` }}>
              {columns.map((status) => {
                const items = tasks.filter((task) => task.status === status.id);
                return (
                  <section
                    key={status.id}
                    onDragOver={(event) => {
                      event.preventDefault();
                      setOver(status.id);
                    }}
                    onDragLeave={() => setOver(null)}
                    onDrop={() => {
                      if (drag) moveTask(drag, status.id);
                      setDrag(null);
                      setOver(null);
                    }}
                    className={cn("flex min-h-105 flex-col gap-1.5 rounded-xl bg-muted/50 p-1.5", over === status.id && "bg-primary/10 ring-2 ring-primary/40")}
                  >
                    <header className="flex items-center gap-2 px-1.5 py-1 text-xs font-medium">
                      <span className={cn("size-2 rounded-full", statusDot[status.id])} />
                      {status.label}
                      <span className="ml-auto rounded bg-background px-1.5 text-muted-foreground">{items.length}</span>
                    </header>
                    {items.map((task) => (
                      <article
                        key={task.id}
                        draggable
                        onDragStart={() => setDrag(task.id)}
                        onDragEnd={() => setDrag(null)}
                        className={cn("cursor-grab rounded-lg bg-background px-2.5 py-2 text-sm shadow-xs ring-1 ring-border", drag === task.id && "opacity-50")}
                      >
                        <p className="line-clamp-2 font-medium leading-snug">{task.title}</p>
                        <div className="mt-1 flex justify-between gap-2 text-xs text-muted-foreground">
                          <span className="truncate">{task.assignee}</span>
                          <span className={cn("shrink-0", isLate(task, today) && "font-medium text-rose-600 dark:text-rose-400")}>{shortDate(task.dueDate)}</span>
                        </div>
                      </article>
                    ))}
                    {items.length === 0 ? <p className="rounded-lg border border-dashed border-border py-4 text-center text-xs text-muted-foreground">Seret tugas ke sini</p> : null}
                  </section>
                );
              })}
            </div>
          ) : null}

          {view === "list" ? (
            <div className={cn(panel, "overflow-x-auto")}>
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-muted-foreground">
                  <tr className="border-b border-border">
                    {["Tugas", "Pelaksana", "Jatuh tempo", "Status"].map((header) => (
                      <th key={header} className="px-3 py-2 font-medium">{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tasks.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-3 py-6 text-center text-muted-foreground">Belum ada tugas.</td>
                    </tr>
                  ) : null}
                  {tasks.map((task) => (
                    <tr key={task.id} className="border-b border-border last:border-0">
                      <td className="px-3 py-1.5 font-medium">{task.title}</td>
                      <td className="px-3">{task.assignee}</td>
                      <td className={cn("px-3", isLate(task, today) && "font-medium text-rose-600 dark:text-rose-400")}>{shortDate(task.dueDate)}</td>
                      <td className="px-3">
                        <div className="flex items-center gap-2">
                          <span className={cn("size-2 rounded-full", statusDot[task.status])} />
                          <select
                            className="h-8 rounded-md border border-input bg-background px-2 text-sm"
                            value={task.status}
                            aria-label={`Status ${task.title}`}
                            onChange={(event) => moveTask(task.id, event.target.value as Task["status"])}
                          >
                            {taskStatuses.map((status) => (
                              <option key={status.id} value={status.id}>{status.label}</option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          {view === "calendar" ? <Timeline tasks={tasks} milestones={milestones} today={today} /> : null}
        </div>
        <ProjectSidebar tasks={tasks} milestones={milestones} today={today} />
      </div>
    </div>
  );
}

function Timeline({ tasks, milestones, today }: { tasks: Task[]; milestones: Milestone[]; today: string }) {
  const items = [
    ...milestones.map((item) => ({ key: item.id, date: item.date, label: item.name, done: item.done, milestone: true, who: "" })),
    ...tasks.filter((task) => task.status !== "cancelled").map((task) => ({
      key: task.id,
      date: task.dueDate,
      label: task.title,
      done: task.status === "completed",
      milestone: false,
      who: task.assignee,
    })),
  ].sort((a, b) => a.date.localeCompare(b.date));
  const byMonth = items.reduce<Record<string, typeof items>>((groups, item) => {
    const month = item.date.slice(0, 7);
    (groups[month] ??= []).push(item);
    return groups;
  }, {});

  if (items.length === 0) {
    return <p className="rounded-xl border border-border bg-card px-3 py-6 text-center text-sm text-muted-foreground">Belum ada tonggak atau tenggat.</p>;
  }

  return (
    <div className="divide-y divide-border rounded-xl border border-border bg-card text-sm">
      {Object.entries(byMonth).map(([month, list]) => (
        <section key={month} className="p-3">
          <h3 className="mb-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {new Date(`${month}-01T00:00:00`).toLocaleDateString("id-ID", { month: "long", year: "numeric", timeZone: "Asia/Jakarta" })}
          </h3>
          <ul className="grid gap-0.5">
            {list.map((item) => {
              const late = !item.done && item.date < today;
              return (
                <li key={item.key} className="flex items-center gap-3 rounded-md px-1.5 py-1 hover:bg-muted/60">
                  <span className="w-14 shrink-0 text-xs text-muted-foreground">{shortDate(item.date)}</span>
                  <span className={cn("shrink-0", item.milestone ? "size-2.5 rotate-45 bg-primary" : "size-2 rounded-full", !item.milestone && (item.done ? "bg-emerald-500" : late ? "bg-rose-500" : "bg-muted-foreground/40"))} />
                  <span className={cn("min-w-0 flex-1 truncate", item.milestone && "font-semibold", item.done && "text-muted-foreground line-through")}>{item.label}</span>
                  {item.who ? <span className="hidden text-xs text-muted-foreground sm:inline">{item.who}</span> : null}
                  <span className={cn("text-xs", item.done ? "text-emerald-600 dark:text-emerald-400" : late ? "font-medium text-rose-600 dark:text-rose-400" : "text-muted-foreground")}>
                    {item.done ? "Selesai" : late ? "Terlambat" : "Terbuka"}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

function ProjectSidebar({ tasks, milestones, today }: { tasks: Task[]; milestones: Milestone[]; today: string }) {
  const panel = "rounded-xl border border-border bg-card p-3";
  const people = Array.from(new Set(tasks.map((task) => task.assignee)));
  const upcoming = tasks
    .filter((task) => task.status !== "completed" && task.status !== "cancelled")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 4);

  return (
    <aside className="grid content-start gap-3 text-sm">
      <section className={panel}>
        <h2 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Perlu perhatian</h2>
        {upcoming.length === 0 ? <p className="text-xs text-muted-foreground">Tidak ada tugas terbuka.</p> : null}
        <ul className="grid gap-1.5">
          {upcoming.map((task) => (
            <li key={task.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
              <span className="truncate">{task.title}</span>
              <span className={cn("text-xs", isLate(task, today) ? "font-medium text-rose-600 dark:text-rose-400" : "text-muted-foreground")}>{shortDate(task.dueDate)}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className={panel}>
        <h2 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Tonggak</h2>
        {milestones.length === 0 ? <p className="text-xs text-muted-foreground">Belum ada tonggak.</p> : null}
        <ol className="relative grid gap-3 border-l border-border pl-4">
          {milestones.map((item) => (
            <li key={item.id} className="relative">
              <span className={cn("absolute top-1 -left-5.25 size-2.5 rotate-45", item.done ? "bg-emerald-500" : "bg-primary")} />
              <p className={cn("font-medium", item.done && "text-muted-foreground line-through")}>{item.name}</p>
              <p className="text-xs text-muted-foreground">{shortDate(item.date)} · {item.done ? "Tercapai" : "Mendatang"}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className={panel}>
        <h2 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Beban tim</h2>
        {people.length === 0 ? <p className="text-xs text-muted-foreground">Belum ada pelaksana.</p> : null}
        <ul className="grid gap-2">
          {people.map((person) => {
            const mine = tasks.filter((task) => task.assignee === person && task.status !== "cancelled");
            const open = mine.filter((task) => task.status !== "completed").length;
            return (
              <li key={person} className="grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-2">
                <span className="grid size-7 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{person[0]}</span>
                <div className="grid gap-1">
                  <span className="truncate">{person}</span>
                  <Meter value={mine.length ? ((mine.length - open) / mine.length) * 100 : 0} tone="bg-emerald-500" />
                </div>
                <span className="text-xs text-muted-foreground">{open} aktif</span>
              </li>
            );
          })}
        </ul>
      </section>
    </aside>
  );
}
