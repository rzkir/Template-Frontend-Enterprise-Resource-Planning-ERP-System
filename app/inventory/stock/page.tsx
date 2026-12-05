import { StockPage } from "@/components/erp/inventory-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/inventory/stock");

export default function Page() {
  return <StockPage />;
}
