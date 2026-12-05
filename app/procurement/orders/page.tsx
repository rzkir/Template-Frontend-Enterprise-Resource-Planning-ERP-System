import { OrdersPage } from "@/components/erp/procurement-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/procurement/orders");

export default function Page() {
  return <OrdersPage />;
}
