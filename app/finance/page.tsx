import { FinanceHomePage } from "@/components/erp/finance-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/finance");

export default function Page() {
  return <FinanceHomePage />;
}
