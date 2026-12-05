import { AnalyticsPage } from "@/components/erp/dashboard-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/dashboard/analytics");

export default function Page() {
  return <AnalyticsPage />;
}
