"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui/spinner";
import { useSession } from "@/context/session.context";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { ready, session } = useSession();

  React.useEffect(() => {
    if (ready && session) router.replace("/dashboard");
  }, [ready, session, router]);

  if (!ready || session) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <Spinner className="size-5" />
      </div>
    );
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_480px]">
      <section className="hidden flex-col justify-between bg-[#172554] p-10 text-white lg:flex">
        <div>
          <div className="grid size-10 place-items-center rounded-xl bg-white/10 text-sm font-semibold">S</div>
          <h2 className="mt-8 max-w-md text-4xl font-semibold tracking-tight">Satu ruang kerja untuk seluruh PT.</h2>
          <p className="mt-4 max-w-md text-sm text-blue-100">SDM, keuangan, inventaris, pengadaan, penjualan, proyek, dan persetujuan dalam antarmuka yang sama.</p>
        </div>
        <p className="text-xs text-blue-200">Prototipe frontend · otorisasi akhir ada di backend</p>
      </section>
      <section className="grid place-items-center bg-background px-6 py-12">
        <div className="w-full max-w-sm">{children}</div>
      </section>
    </div>
  );
}
