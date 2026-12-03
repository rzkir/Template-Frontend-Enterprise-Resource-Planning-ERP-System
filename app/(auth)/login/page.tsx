import type { Metadata } from "next";

import { LoginScreen } from "@/components/erp/auth-screen";

export const metadata: Metadata = { title: "Masuk · Sinar ERP" };
export const instant = false;

export default function Page() {
  return <LoginScreen />;
}
