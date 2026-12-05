"use client";

import * as React from "react";
import { useCookie } from "@/hooks/cookies";
import { useCache } from "@/hooks/cache";
import { ACCESS_COOKIE, BASE_PERMISSIONS, PERMISSION_CACHE, SESSION_COOKIE, canRole } from "@/lib/access";
import { clearCookie, writeCookie } from "@/service/cookies.service";

const MONTH = 60 * 60 * 24 * 30;
const SESSION = 60 * 60 * 12;

type SessionContextValue = {
  ready: boolean;
  session: SessionUser | null;
  permissions: PermissionMatrix;
  can: (module: ModuleId, action: Action) => boolean;
  savePermissions: (matrix: PermissionMatrix | null) => void;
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
  const [raw, setCookie] = useCookie(SESSION_COOKIE, initialSession ? JSON.stringify(initialSession) : null);
  const [storedPermissions, setStoredPermissions] = useCache(PERMISSION_CACHE);
  const session = parseSession(raw);
  const permissions = React.useMemo(() => {
    if (!storedPermissions) return BASE_PERMISSIONS;
    try {
      const parsed = JSON.parse(storedPermissions) as PermissionMatrix;
      if (!parsed || typeof parsed !== "object") return BASE_PERMISSIONS;
      return parsed;
    } catch {
      return BASE_PERMISSIONS;
    }
  }, [storedPermissions]);
  const savePermissions = React.useCallback(
    (matrix: PermissionMatrix | null) => setStoredPermissions(matrix ? JSON.stringify(matrix) : null),
    [setStoredPermissions],
  );
  const can = React.useCallback(
    (module: ModuleId, action: Action) => {
      if (!session) return false;
      return canRole(session.role, module, action, permissions[session.role]);
    },
    [permissions, session],
  );

  React.useEffect(() => {
    if (!session) {
      clearCookie(ACCESS_COOKIE);
      return;
    }
    writeCookie(ACCESS_COOKIE, JSON.stringify(permissions[session.role] ?? {}), MONTH);
  }, [permissions, session]);

  const value = React.useMemo<SessionContextValue>(
    () => ({
      ready: true,
      session,
      permissions,
      can,
      savePermissions,
      signIn: (next, remember) => setCookie(JSON.stringify(next), remember ? MONTH : SESSION),
      signOut: () => setCookie(null),
      updateSession: (patch) => {
        if (!session) return;
        setCookie(JSON.stringify({ ...session, ...patch }));
      },
    }),
    [can, permissions, savePermissions, session, setCookie],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = React.useContext(SessionContext);
  if (!context) throw new Error("useSession harus berada di dalam SessionProvider");
  return context;
}
