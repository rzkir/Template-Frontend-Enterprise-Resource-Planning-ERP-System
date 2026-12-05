import { WarehousesPage } from "@/components/erp/inventory-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/inventory/warehouses");

export default function Page() {
  return <WarehousesPage />;
}
