import { ExpensesPage } from "@/components/erp/finance-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/finance/expenses");

export default function Page() {
  return <ExpensesPage />;
}
