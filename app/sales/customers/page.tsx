import { CustomersPage } from "@/components/erp/sales-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/sales/customers");

export default function Page() {
  return <CustomersPage />;
}
