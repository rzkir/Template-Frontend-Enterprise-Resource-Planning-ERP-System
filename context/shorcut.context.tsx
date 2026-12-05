"use client";

import * as React from "react";
import { nextTheme, useTheme } from "@/context/thema.context";
import { useCache } from "@/hooks/cache";
import { readCache } from "@/service/cache.service";

export const SHORTCUTS = [
  { id: "search", label: "Cari", keys: ["Ctrl", "K"] },
  { id: "menu", label: "Menu", keys: ["Ctrl", "B"] },
  { id: "create", label: "Buat cepat", keys: ["Ctrl", "N"] },
  { id: "notice", label: "Notifikasi", keys: ["Ctrl", "Shift", "M"] },
  { id: "help", label: "Bantuan", keys: ["Ctrl", "/"] },
  { id: "theme", label: "Tema", keys: ["Ctrl", "\\"] },
] as const;

type ShortcutId = (typeof SHORTCUTS)[number]["id"] | "escape";
type Handler = () => void;

type ShortcutContextValue = {
  shortcuts: typeof SHORTCUTS;
  register: (id: ShortcutId, handler: Handler) => () => void;
};

const ShortcutContext = React.createContext<ShortcutContextValue | null>(null);

function typing(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

export function ShortcutProvider({ children }: { children: React.ReactNode }) {
  const handlers = React.useRef(new Map<ShortcutId, Handler>());
  const { theme, setTheme } = useTheme();
  const [, setSidebar] = useCache("erp.sidebar", "open");

  const register = React.useCallback((id: ShortcutId, handler: Handler) => {
    handlers.current.set(id, handler);
    return () => {
      if (handlers.current.get(id) === handler) handlers.current.delete(id);
    };
  }, []);

  React.useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        handlers.current.get("escape")?.();
        return;
      }
      const mod = event.metaKey || event.ctrlKey;
      if (!mod || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === "k" && !event.shiftKey) {
        event.preventDefault();
        handlers.current.get("search")?.();
        return;
      }
      if (typing(event.target)) return;
      if (key === "b" && !event.shiftKey) {
        event.preventDefault();
        setSidebar(readCache("erp.sidebar") === "collapsed" ? "open" : "collapsed");
        return;
      }
      if (key === "n" && !event.shiftKey) {
        event.preventDefault();
        handlers.current.get("create")?.();
        return;
      }
      if (key === "m" && event.shiftKey) {
        event.preventDefault();
        handlers.current.get("notice")?.();
        return;
      }
      if (key === "/" && !event.shiftKey) {
        event.preventDefault();
        handlers.current.get("help")?.();
        return;
      }
      if (key === "\\" && !event.shiftKey) {
        event.preventDefault();
        setTheme(nextTheme(theme));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSidebar, setTheme, theme]);

  const value = React.useMemo(() => ({ shortcuts: SHORTCUTS, register }), [register]);

  return <ShortcutContext.Provider value={value}>{children}</ShortcutContext.Provider>;
}

export function useShortcuts() {
  const context = React.useContext(ShortcutContext);
  if (!context) throw new Error("useShortcuts harus berada di dalam ShortcutProvider");
  return context.shortcuts;
}

export function useShortcut(id: ShortcutId, handler: Handler) {
  const context = React.useContext(ShortcutContext);
  const handlerRef = React.useRef(handler);
  React.useEffect(() => {
    handlerRef.current = handler;
  });
  React.useEffect(() => {
    if (!context) return;
    return context.register(id, () => handlerRef.current());
  }, [context, id]);
}
