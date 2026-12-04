"use client";

import { Suspense } from "react";
import { Shell } from "@/components/erp/shell";
import { WorkspaceProvider } from "@/context/workspace.context";
import { SpleshScreen } from "@/components/helper/spleshscreen.helper";
import { SpleshScreenProvider } from "@/context/spleshscreen.context";
import { useSession } from "@/context/session.context";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const { ready, session } = useSession();
  const waiting = !ready || !session;

  return (
    <WorkspaceProvider>
      <SpleshScreenProvider open={waiting}>
        <SpleshScreen />
        <Suspense fallback={<SpleshScreen open />}>
          <Shell>{children}</Shell>
        </Suspense>
      </SpleshScreenProvider>
    </WorkspaceProvider>
  );
}
