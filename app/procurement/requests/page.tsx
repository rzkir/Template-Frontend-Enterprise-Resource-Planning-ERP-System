import { RequestsPage } from "@/components/erp/procurement-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/procurement/requests");

export default function Page() {
  return <RequestsPage />;
}
