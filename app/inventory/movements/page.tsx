import { MovementsPage } from "@/components/erp/inventory-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/inventory/movements");

export default function Page() {
  return <MovementsPage />;
}
