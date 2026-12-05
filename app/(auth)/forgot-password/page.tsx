import { ForgotScreen } from "@/components/erp/auth-screen";

import { meta } from "@/hooks/metadata";

export const metadata = meta("/forgot-password");

export default function Page() {
  return <ForgotScreen />;
}
