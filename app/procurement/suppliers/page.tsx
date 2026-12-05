import { SuppliersPage } from "@/components/erp/procurement-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/procurement/suppliers");

export default function Page() {
  return <SuppliersPage />;
}
