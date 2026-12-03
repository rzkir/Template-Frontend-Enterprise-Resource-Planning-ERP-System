"use client";

import * as React from "react";
import { useCookie } from "@/hooks/cookies";
import type { RoleId, SessionUser } from "@/types/erp";

const COOKIE = "erp_session";
const MONTH = 60 * 60 * 24 * 30;
const SESSION = 60 * 60 * 12;

type SessionContextValue = {
  ready: boolean;
  session: SessionUser | null;
  signIn: (session: SessionUser, remember: boolean) => void;
  signOut: () => void;
  updateSession: (patch: Partial<SessionUser>) => void;
};

const SessionContext = React.createContext<SessionContextValue | null>(null);

function parseSession(raw: string | null) {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionUser;
  } catch {
    return null;
  }
}

export function SessionProvider({
  children,
  initialSession = null,
}: {
  children: React.ReactNode;
  initialSession?: SessionUser | null;
}) {
  const [raw, setCookie] = useCookie(COOKIE, initialSession ? JSON.stringify(initialSession) : null);
  const session = parseSession(raw);

  const value = React.useMemo<SessionContextValue>(
    () => ({
      ready: true,
      session,
      signIn: (next, remember) => setCookie(JSON.stringify(next), remember ? MONTH : SESSION),
      signOut: () => setCookie(null),
      updateSession: (patch) => {
        if (!session) return;
        setCookie(JSON.stringify({ ...session, ...patch }));
      },
    }),
    [session, setCookie],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = React.useContext(SessionContext);
  if (!context) throw new Error("useSession harus berada di dalam SessionProvider");
  return context;
}

export type { RoleId };
