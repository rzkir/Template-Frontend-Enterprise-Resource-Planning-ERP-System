"use client";

import { useEffect, useState } from "react";

import { Check, Loader2 } from "lucide-react";

import { useSpleshScreen } from "@/context/spleshscreen.context";

export function SpleshScreen({ open }: { open?: boolean }) {
  const splash = useSpleshScreen();
  const visible = open ?? splash.open;
  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-hidden bg-background" role="status" aria-live="polite" aria-busy="true">
      <div className="pointer-events-none absolute -top-40 left-1/2 size-144 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />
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

const STEPS = ["Menyimpan preferensi", "Menutup sesi kerja", "Mengosongkan ruang kerja"];
const STEP_MS = 380;
const TAIL_MS = 520;

export function LogoutSplashScreen({
  open,
  name,
  onDone,
}: {
  open: boolean;
  name?: string;
  onDone?: () => void;
}) {
  const [done, setDone] = useState(0);
  const [shown, setShown] = useState(open);
  if (open !== shown) {
    setShown(open);
    if (open) setDone(0);
  }

  useEffect(() => {
    if (!open) return;
    const ticks = STEPS.map((_, i) => window.setTimeout(() => setDone(i + 1), STEP_MS * (i + 1)));
    const finish = window.setTimeout(() => onDone?.(), STEP_MS * STEPS.length + TAIL_MS);
    return () => {
      ticks.forEach((t) => window.clearTimeout(t));
      window.clearTimeout(finish);
    };
  }, [open, onDone]);

  if (!open) return null;

  const firstName = name?.split(" ")[0];
  const progress = Math.round((done / STEPS.length) * 100);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-hidden bg-background px-6"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="pointer-events-none absolute -bottom-48 left-1/2 size-136 -translate-x-1/2 rounded-full bg-primary/12 blur-3xl" />

      <section className="relative w-full max-w-sm rounded-2xl border bg-card p-7 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-base font-bold text-primary-foreground">
            S
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">Sinar ERP</span>
            <span className="block truncate text-xs text-muted-foreground">
              {firstName ? `Sampai jumpa lagi, ${firstName}.` : "Anda telah keluar."}
            </span>
          </span>
        </div>

        <div className="mt-6 h-1 overflow-hidden rounded-full bg-muted">
          <span
            className="block h-full rounded-full bg-primary transition-[width] duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <ul className="mt-5 grid gap-2.5">
          {STEPS.map((step, i) => {
            const finished = i < done;
            const current = i === done;
            return (
              <li key={step} className="flex items-center gap-2.5 text-[13px]">
                <span
                  className={
                    finished
                      ? "grid size-4 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"
                      : "grid size-4 shrink-0 place-items-center rounded-full border text-muted-foreground"
                  }
                >
                  {finished ? (
                    <Check className="size-3" />
                  ) : current ? (
                    <Loader2 className="size-3 animate-spin" />
                  ) : null}
                </span>
                <span className={finished ? "text-foreground" : "text-muted-foreground"}>{step}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <p className="absolute bottom-8 text-xs text-muted-foreground">PT Sinar Nusantara</p>
    </div>
  );
}
