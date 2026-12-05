import { SalesQuotesPage } from "@/components/erp/sales-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/sales/quotations");

export default function Page() {
  return <SalesQuotesPage />;
}
