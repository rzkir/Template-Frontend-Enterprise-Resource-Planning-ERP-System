import { ActivityPage } from "@/components/erp/dashboard-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/dashboard/activity");

export default function Page() {
  return <ActivityPage />;
}