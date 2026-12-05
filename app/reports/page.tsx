import { ReportsPage } from "@/components/erp/admin-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/reports");

export default function Page() {
  return <ReportsPage />;
}
