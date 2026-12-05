import { LoginScreen } from "@/components/erp/auth-screen";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/login");
export const instant = false;

export default function Page() {
  return <LoginScreen />;
}
