import { QuotationsPage } from "@/components/erp/procurement-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/procurement/quotations");

export default function Page() {
  return <QuotationsPage />;
}
