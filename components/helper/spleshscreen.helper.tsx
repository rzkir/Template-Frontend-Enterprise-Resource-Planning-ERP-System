"use client";

import { useSpleshScreen } from "@/context/spleshscreen.context";

export function SpleshScreen({ open }: { open?: boolean }) {
  const splash = useSpleshScreen();
  const visible = open ?? splash.open;
  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-hidden bg-background" role="status" aria-live="polite" aria-busy="true">
      <div className="pointer-events-none absolute -top-40 left-1/2 size-[36rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />
      <div className="relative flex flex-col items-center text-center">
        <div className="relative grid size-20 place-items-center">
          <span className="absolute inset-0 animate-ping rounded-3xl bg-primary/20" />
          <span className="relative grid size-20 place-items-center rounded-3xl bg-primary text-2xl font-bold text-primary-foreground shadow-lg">S</span>
        </div>
        <p className="mt-8 text-2xl font-semibold tracking-tight">Sinar ERP</p>
        <p className="mt-1 text-sm text-muted-foreground">Menyiapkan ruang kerja…</p>
        <div className="mt-6 flex gap-1.5" aria-hidden>
          {[0, 150, 300].map((delay) => (
            <span key={delay} className="size-2 animate-bounce rounded-full bg-primary" style={{ animationDelay: `${delay}ms` }} />
          ))}
        </div>
      </div>
      <p className="absolute bottom-8 text-xs text-muted-foreground">PT Sinar Nusantara</p>
    </div>
  );
}
