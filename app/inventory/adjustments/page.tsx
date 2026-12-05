import { AdjustmentsPage } from "@/components/erp/inventory-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/inventory/adjustments");

export default function Page() {
  return <AdjustmentsPage />;
}
