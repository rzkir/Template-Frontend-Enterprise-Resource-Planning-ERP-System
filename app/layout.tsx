import "./globals.css";

import { ThemeProvider } from "@/context/thema.context";

import { Toaster } from "@/components/ui/toast";

import { SessionFrame } from "@/context/pathname.context";

import { geistMono, geistSans } from "@/hooks/fonts";

export { metadata } from "@/hooks/metadata";

export const instant = false;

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
          <SessionFrame>{children}</SessionFrame>
        </ThemeProvider>
        <Toaster />
      </body>
    </html>
  );
}
