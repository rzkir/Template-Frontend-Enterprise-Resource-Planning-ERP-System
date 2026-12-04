"use client";

import * as React from "react";

import { useCache } from "@/hooks/cache";

import { readCache, subscribeCache } from "@/service/cache.service";

export const THEME_KEY = "erp.theme";

export type ThemeChoice = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

type ThemeContextValue = {
    theme: ThemeChoice;
    resolved: ResolvedTheme;
    setTheme: (theme: ThemeChoice) => void;
};

const ThemeContext = React.createContext<ThemeContextValue | null>(null);
const ORDER: ThemeChoice[] = ["system", "dark", "light"];

export function isThemeChoice(value: string | null): value is ThemeChoice {
    return value === "system" || value === "light" || value === "dark";
}

export function resolveTheme(choice: string | null): ResolvedTheme {
    const mode = isThemeChoice(choice) ? choice : "system";
    if (mode === "light" || mode === "dark") return mode;
    if (typeof window === "undefined") return "light";
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyTheme(choice: string | null) {
    const resolved = resolveTheme(choice);
    document.documentElement.classList.toggle("dark", resolved === "dark");
    document.documentElement.style.colorScheme = resolved;
    return resolved;
}

function subscribeSystem(listener: () => void) {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
}

function readSystemDark() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function nextTheme(choice: ThemeChoice) {
    return ORDER[(ORDER.indexOf(choice) + 1) % ORDER.length];
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [stored, writeTheme] = useCache(THEME_KEY);
    const theme: ThemeChoice = isThemeChoice(stored) ? stored : "system";
    const systemDark = React.useSyncExternalStore(subscribeSystem, readSystemDark, () => false);
    const resolved: ResolvedTheme = theme === "system" ? (systemDark ? "dark" : "light") : theme;

    React.useLayoutEffect(() => {
        const apply = () => applyTheme(readCache(THEME_KEY));
        apply();
        const unsubscribe = subscribeCache(THEME_KEY, apply);
        const media = window.matchMedia("(prefers-color-scheme: dark)");
        media.addEventListener("change", apply);
        return () => {
            unsubscribe();
            media.removeEventListener("change", apply);
        };
    }, []);

    const setTheme = React.useCallback(
        (next: ThemeChoice) => {
            writeTheme(next);
            applyTheme(next);
        },
        [writeTheme],
    );

    const value = React.useMemo(() => ({ theme, resolved, setTheme }), [theme, resolved, setTheme]);

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
    const context = React.useContext(ThemeContext);
    if (!context) throw new Error("useTheme harus berada di dalam ThemeProvider");
    return context;
}
