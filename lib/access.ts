import raw from "@/constants/data.json";

import { routeMeta } from "@/hooks/metadata";

import { allows } from "@/lib/permissions";

export const SESSION_COOKIE = "erp_session";

export const ACCESS_COOKIE = "erp_access";

export const PERMISSION_CACHE = "erp.permissions";

export const BASE_PERMISSIONS = raw.permissions as PermissionMatrix;

const PUBLIC_PATHS = new Set(["/", "/login", "/forgot-password"]);

export function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.has(pathname);
}

export function parseSession(
  rawValue: string | undefined | null,
): SessionUser | null {
  if (!rawValue) return null;
  const candidates = [rawValue];
  try {
    candidates.push(decodeURIComponent(rawValue));
  } catch {
    /* cookie sudah terurai */
  }
  for (const item of candidates) {
    try {
      const parsed = JSON.parse(item) as SessionUser;
      if (parsed?.userId && parsed.role && BASE_PERMISSIONS[parsed.role])
        return parsed;
    } catch {
      /* coba bentuk berikutnya */
    }
  }
  return null;
}

export function parseGrants(rawValue: string | undefined | null) {
  if (!rawValue) return null;
  try {
    const parsed = JSON.parse(rawValue) as Partial<Record<ModuleId, Action[]>>;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
      return null;
    return parsed;
  } catch {
    return null;
  }
}

function matches(pattern: string, pathname: string) {
  const left = pattern.split("/").filter(Boolean);
  const right = pathname.split("/").filter(Boolean);
  if (left.length !== right.length) return false;
  return left.every(
    (part, index) => part.startsWith(":") || part === right[index],
  );
}

export function moduleForPath(pathname: string): ModuleId | null {
  const found = [...routeMeta]
    .sort((a, b) => b.pattern.length - a.pattern.length)
    .find((item) => matches(item.pattern, pathname));
  return found?.meta.role ?? null;
}

export function canRole(
  role: RoleId,
  module: ModuleId,
  action: Action,
  grants?: Partial<Record<ModuleId, Action[]>> | null,
) {
  const matrix = grants
    ? ({ ...BASE_PERMISSIONS, [role]: grants } as PermissionMatrix)
    : BASE_PERMISSIONS;
  return allows(matrix, role, module, action);
}

export function canViewPath(
  role: RoleId,
  pathname: string,
  grants?: Partial<Record<ModuleId, Action[]>> | null,
) {
  const area = moduleForPath(pathname);
  if (!area) return true;
  return canRole(role, area, "view", grants);
}
