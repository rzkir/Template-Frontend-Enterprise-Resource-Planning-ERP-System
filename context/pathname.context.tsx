import { cookies } from "next/headers";

import type { ReactNode } from "react";

import { SessionProvider } from "@/context/session.context";

import { WorkspaceProvider } from "@/context/workspace.context";

export async function SessionFrame({ children }: { children: ReactNode }) {
  const jar = await cookies();
  const raw = jar.get("erp_session")?.value;
  let initialSession: SessionUser | null = null;
  if (raw) {
    try {
      initialSession = JSON.parse(raw) as SessionUser;
    } catch {
      try {
        initialSession = JSON.parse(decodeURIComponent(raw)) as SessionUser;
      } catch {
        initialSession = null;
      }
    }
  }

  return (
    <SessionProvider initialSession={initialSession}>
      <WorkspaceProvider>{children}</WorkspaceProvider>
    </SessionProvider>
  );
}
