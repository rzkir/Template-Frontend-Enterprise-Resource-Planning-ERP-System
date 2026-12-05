"use client";

import * as React from "react";

import {
  readCache,
  removeCache,
  subscribeCache,
  writeCache,
} from "@/service/cache.service";

export function useCache(key: string, serverValue: string | null = null) {
  const value = React.useSyncExternalStore(
    React.useCallback(
      (listener: () => void) => subscribeCache(key, listener),
      [key],
    ),
    () => readCache(key),
    () => serverValue,
  );

  const setValue = React.useCallback(
    (next: string | null) => {
      if (next === null) removeCache(key);
      else writeCache(key, next);
    },
    [key],
  );

  return [value, setValue] as const;
}
