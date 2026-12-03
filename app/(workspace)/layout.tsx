"use client";

import { Suspense } from "react";
import { Spinner } from "@/components/ui/spinner";
import { Shell } from "@/components/erp/shell";
import { WorkspaceProvider } from "@/context/workspace.context";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <WorkspaceProvider>
      <Suspense
        fallback={
          <div className="grid min-h-dvh place-items-center">
            <Spinner />
          </div>
        }
      >
        <Shell>{children}</Shell>
      </Suspense>
    </WorkspaceProvider>
  );
}
