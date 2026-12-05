"use client";

import * as React from "react";

export function useOpen<T extends string>() {
  const [current, setCurrent] = React.useState<T | null>(null);

  const open = React.useCallback((id: T) => {
    setCurrent(id);
  }, []);

  const close = React.useCallback((id?: T) => {
    setCurrent((value) => (id === undefined || value === id ? null : value));
  }, []);

  const toggle = React.useCallback((id: T) => {
    setCurrent((value) => (value === id ? null : id));
  }, []);

  const setOpen = React.useCallback((id: T, next: boolean) => {
    setCurrent((value) => (next ? id : value === id ? null : value));
  }, []);

  return { current, open, close, toggle, setOpen };
}
