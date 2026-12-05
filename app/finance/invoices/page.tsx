import { InvoicesPage } from "@/components/erp/finance-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/finance/invoices");

export default function Page() {
  return <InvoicesPage />;
}
