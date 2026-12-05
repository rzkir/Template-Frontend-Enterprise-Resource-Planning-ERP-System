import { AccountsPage } from "@/components/erp/finance-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/finance/accounts");

export default function Page() {
  return <AccountsPage />;
}
