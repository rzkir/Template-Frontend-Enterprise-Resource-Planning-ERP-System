import { LeadsPage } from "@/components/erp/sales-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/sales/leads");

export default function Page() {
  return <LeadsPage />;
}
