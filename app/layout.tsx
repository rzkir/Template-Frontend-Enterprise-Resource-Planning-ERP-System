import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { cookies } from "next/headers";

import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";

import { SpleshScreen } from "@/components/helper/spleshscreen.helper";
import { SessionProvider } from "@/context/session.context";
import { ThemeProvider } from "@/context/thema.context";
import { Toaster } from "@/components/ui/toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sinar ERP",
  description: "Sistem ERP PT Sinar Nusantara untuk operasional, keuangan, SDM, dan pengadaan.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-foreground">
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('erp.theme');var dark=t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',dark);document.documentElement.style.colorScheme=dark?'dark':'light'}catch(e){}",
          }}
        />
        <ThemeProvider>
          <Suspense fallback={<SpleshScreen open />}>
            <SessionFrame>{children}</SessionFrame>
          </Suspense>
        </ThemeProvider>
        <Toaster />
      </body>
    </html>
  );
}

async function SessionFrame({ children }: { children: ReactNode }) {
  const jar = await cookies();
  const raw = jar.get("erp_session")?.value;
  let initialSession: SessionUser | null = null;
  if (raw) {
    try {
      initialSession = JSON.parse(raw) as SessionUser;
    } catch {
      try {
        initialSession = JSON.parse(decodeURIComponent(raw)) as SessionUser;
      } catch {
        initialSession = null;
      }
    }
  }

  return <SessionProvider initialSession={initialSession}>{children}</SessionProvider>;
}
