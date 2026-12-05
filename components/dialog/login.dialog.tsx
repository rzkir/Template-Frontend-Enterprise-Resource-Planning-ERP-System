"use client";

import { ArrowRight, Users } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { ROLE_LABEL } from "@/lib/permissions";

export function LoginDialog({ users, onPick }: { users: AppUser[]; onPick: (user: AppUser) => void }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button type="button" variant="outline" className="h-10" />}>
        <Users className="size-4" />
        Pilih akun demo
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Akun demo</DialogTitle>
          <DialogDescription>Klik salah satu akun, formulir akan terisi otomatis.</DialogDescription>
        </DialogHeader>
        <div className="grid max-h-[60vh] gap-2 overflow-y-auto">
          {users.map((user) => (
            <DialogClose
              key={user.id}
              render={
                <button
                  type="button"
                  onClick={() => onPick(user)}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-accent"
                />
              }
            >
              <span className="grid size-9 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                {user.name.charAt(0)}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{user.name}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {ROLE_LABEL[user.role as RoleId]} · {user.email}
                </span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
            </DialogClose>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
