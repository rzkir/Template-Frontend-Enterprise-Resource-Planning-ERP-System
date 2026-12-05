"use client";

import Link from "next/link";

import { ChevronDown, CircleHelp, LogOut, Settings } from "lucide-react";

import { ROLE_LABEL } from "@/lib/permissions";

import { useSession } from "@/context/session.context";

import { useWorkspace } from "@/context/workspace.context";

export function ProfileMenu({
  open,
  onOpenChange,
  onHelp,
  onLogout,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onHelp: () => void;
  onLogout: () => void;
}) {
  const { session, updateSession } = useSession();
  const { data } = useWorkspace();
  if (!session) return null;

  function switchRole(role: RoleId) {
    const user = data.users.find((item) => item.role === role && item.status === "active");
    if (!user) return;
    updateSession({ userId: user.id, employeeId: user.employeeId, name: user.name, email: user.email, role });
    onOpenChange(false);
  }

  return (
    <div className="relative ml-1">
      <button type="button" onClick={() => onOpenChange(!open)} className="flex items-center gap-2 rounded-full p-1 pr-2 hover:bg-muted" aria-label="Menu profil" aria-expanded={open}>
        <span className="grid size-8 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{session.name.slice(0, 1)}</span>
        <span className="hidden text-left leading-tight lg:block">
          <span className="block text-[13px] font-medium text-foreground">{session.name}</span>
          <span className="block text-[11px] text-muted-foreground">{ROLE_LABEL[session.role]}</span>
        </span>
        <ChevronDown className="hidden size-4 text-muted-foreground lg:block" />
      </button>
      {open ? (
        <div className="absolute right-0 z-30 mt-2 w-64 rounded-2xl bg-popover p-2 shadow-xl ring-1 ring-foreground/10">
          <p className="px-2 py-1 text-sm font-medium">{session.name}</p>
          <p className="px-2 pb-2 text-xs text-muted-foreground">{session.email}</p>
          <label className="grid gap-1 px-2 py-1 text-xs">
            Simulasikan peran
            <select className="h-8 rounded-lg border border-input bg-card px-2 text-sm" value={session.role} onChange={(event) => switchRole(event.target.value as RoleId)} aria-label="Simulasikan peran">
              {data.users.filter((user) => user.status === "active").map((user) => (
                <option key={user.id} value={user.role}>
                  {ROLE_LABEL[user.role]}
                </option>
              ))}
            </select>
          </label>
          <Link href="/settings/preferences" onClick={() => onOpenChange(false)} className="mt-1 flex items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-muted">
            <Settings className="size-4" />
            Pengaturan
          </Link>
          <button type="button" className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-muted" onClick={onHelp}>
            <CircleHelp className="size-4" />
            Bantuan
          </button>
          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-muted"
            onClick={() => {
              onOpenChange(false);
              onLogout();
            }}
          >
            <LogOut className="size-4" />
            Keluar
          </button>
        </div>
      ) : null}
    </div>
  );
}
