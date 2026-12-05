import { ProductsPage } from "@/components/erp/inventory-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/inventory/products");

export default function Page() {
  return <ProductsPage />;
}
