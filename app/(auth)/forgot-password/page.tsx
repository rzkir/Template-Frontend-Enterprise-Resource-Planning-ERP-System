import type { Metadata } from "next";
import { ForgotScreen } from "@/components/erp/auth-screen";

export const metadata: Metadata = { title: "Lupa kata sandi · Sinar ERP" };

export default function Page() {
  return <ForgotScreen />;
}
