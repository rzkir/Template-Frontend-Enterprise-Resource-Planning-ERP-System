import { DashboardPage } from "@/components/erp/dashboard-pages";

import { meta } from "@/hooks/metadata";

export const metadata = meta("/dashboard");

export default function Page() {
  return <DashboardPage />;
}
