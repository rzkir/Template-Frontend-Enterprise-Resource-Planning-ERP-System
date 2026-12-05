import { BudgetsPage } from "@/components/erp/finance-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/finance/budgets");

export default function Page() {
  return <BudgetsPage />;
}
