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
import { useCache } from "@/hooks/cache";
import { cn } from "@/lib/utils";

export { useHeading };

export function Shell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { ready, session } = useSession();
  const { can } = useWorkspace();
  const [sidebar] = useCache("erp.sidebar", "open");
  const collapsed = sidebar === "collapsed";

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
          <div className="flex h-dvh overflow-hidden bg-background font-sans text-foreground">
            <Sidebar />
            <div className={cn("flex min-w-0 flex-1 flex-col bg-background", collapsed ? "lg:pl-0" : "lg:pl-64")}>
              <SiteHeader />
              <main className="min-h-0 flex-1 overflow-y-auto">
                <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:py-8">
                  {can(meta.module, "view") ? children : <AccessDenied />}
                </div>
              </main>
            </div>
          </div>
        </TooltipProvider>
      </HeadingProvider>
    </ShortcutProvider>
  );
}
