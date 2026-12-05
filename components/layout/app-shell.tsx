"use client";

import { Suspense } from "react";

import { Shell } from "@/components/erp/shell";

import { SpleshScreen } from "@/components/helper/spleshscreen.helper";

import { SpleshScreenProvider } from "@/context/spleshscreen.context";

import { useSession } from "@/context/session.context";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { ready, session } = useSession();
  const waiting = !ready || !session;

  return (
    <SpleshScreenProvider open={waiting}>
      <SpleshScreen />
      <Suspense fallback={<SpleshScreen open />}>
        <Shell>{children}</Shell>
      </Suspense>
    </SpleshScreenProvider>
  );
}
