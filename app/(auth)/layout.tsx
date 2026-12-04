"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { SpleshScreen } from "@/components/helper/spleshscreen.helper";
import { SpleshScreenProvider } from "@/context/spleshscreen.context";
import { useSession } from "@/context/session.context";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { ready, session } = useSession();

  React.useEffect(() => {
    if (ready && session) router.replace("/dashboard");
  }, [ready, session, router]);

  const waiting = !ready || Boolean(session);

  return (
    <SpleshScreenProvider open={waiting}>
      <SpleshScreen />
      <React.Fragment key={session ? "session" : "signed-out"}>{children}</React.Fragment>
    </SpleshScreenProvider>
  );
}
