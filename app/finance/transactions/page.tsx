import { TransactionsPage } from "@/components/erp/finance-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/finance/transactions");

export default function Page() {
  return <TransactionsPage />;
}
