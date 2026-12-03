import type { Metadata } from "next";
import { cookies } from "next/headers";

import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";

import { SessionProvider } from "@/context/session.context";
import { Toaster } from "@/components/ui/toast";
import type { SessionUser } from "@/types/erp";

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

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const jar = await cookies();
  const raw = jar.get("erp_session")?.value;
  let initialSession: SessionUser | null = null;
  if (raw) {
    try {
      initialSession = JSON.parse(decodeURIComponent(raw)) as SessionUser;
    } catch {
      initialSession = null;
    }
  }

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
              "try{if(localStorage.getItem('erp.theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}",
          }}
        />
        <SessionProvider initialSession={initialSession}>{children}</SessionProvider>
        <Toaster />
      </body>
    </html>
  );
}
