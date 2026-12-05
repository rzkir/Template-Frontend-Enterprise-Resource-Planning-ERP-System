import { FinanceReportsPage } from "@/components/erp/finance-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/finance/reports");

export default function Page() {
  return <FinanceReportsPage />;
}
