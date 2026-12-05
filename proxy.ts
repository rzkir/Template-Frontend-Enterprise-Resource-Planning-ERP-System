import { NextResponse } from "next/server";

import type { NextRequest } from "next/server";

import {
  ACCESS_COOKIE,
  BASE_PERMISSIONS,
  SESSION_COOKIE,
  canViewPath,
  isPublicPath,
  parseGrants,
  parseSession,
} from "@/lib/access";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = parseSession(request.cookies.get(SESSION_COOKIE)?.value);

  if (isPublicPath(pathname)) {
    if (session && pathname !== "/")
      return NextResponse.redirect(new URL("/dashboard", request.url));
    return NextResponse.next();
  }

  if (!session) return NextResponse.redirect(new URL("/login", request.url));

  const grants =
    parseGrants(request.cookies.get(ACCESS_COOKIE)?.value) ??
    BASE_PERMISSIONS[session.role];
  if (!canViewPath(session.role, pathname, grants)) {
    if (pathname === "/dashboard") return NextResponse.next();
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
