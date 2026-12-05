import { SalesOrdersPage } from "@/components/erp/sales-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/sales/orders");

export default function Page() {
  return <SalesOrdersPage />;
}
