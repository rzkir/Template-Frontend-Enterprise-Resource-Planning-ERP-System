import { ReceiptsPage } from "@/components/erp/procurement-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/procurement/receipts");

export default function Page() {
  return <ReceiptsPage />;
}
