"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { TooltipProvider } from "@/components/ui/tooltip";
import { matchRoute } from "@/lib/navigation";
import { useSession } from "@/context/session.context";
import { readCookie } from "@/service/cookies.service";
import { useWorkspace } from "@/context/workspace.context";
import { AccessDenied } from "@/components/erp/ui";
import { ShortcutProvider } from "@/context/shorcut.context";
import { Sidebar } from "@/components/layout/sidebar";
import { HeadingProvider, SiteHeader, useHeading } from "@/components/layout/site-header";

export { useHeading };

export function Shell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { ready, session } = useSession();
  const { can } = useWorkspace();

  React.useEffect(() => {
    if (!ready || session || readCookie("erp_session")) return;
    router.replace("/login");
  }, [ready, session, router]);

  if (!ready || !session) return null;

  const meta = matchRoute(pathname);

  return (
    <ShortcutProvider>
      <HeadingProvider>
        <TooltipProvider delay={300}>
          <div className="flex h-dvh overflow-hidden bg-background">
            <Sidebar />
            <div className="flex min-w-0 flex-1 flex-col bg-background text-foreground">
              <SiteHeader />
              <main className="min-h-0 flex-1 overflow-y-auto px-6 pt-4 pb-8">
                {can(meta.module, "view") ? children : <AccessDenied />}
              </main>
            </div>
          </div>
        </TooltipProvider>
      </HeadingProvider>
    </ShortcutProvider>
  );
}
