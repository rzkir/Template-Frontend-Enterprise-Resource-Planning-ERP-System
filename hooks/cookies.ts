"use client";

import * as React from "react";

import { clearCookie, readCookie, writeCookie } from "@/service/cookies.service";

export function useCookie(name: string, initial: string | null = null) {
  const [value, setValue] = React.useState(initial);
  if (typeof document !== "undefined") {
    const live = readCookie(name);
    if (live !== value) setValue(live);
  }

  const setCookie = React.useCallback(
    (next: string | null, maxAge = 60 * 60 * 24 * 30) => {
      if (next === null) clearCookie(name);
      else writeCookie(name, next, maxAge);
      setValue(next);
    },
    [name],
  );

  return [value, setCookie] as const;
}
