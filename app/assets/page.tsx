import { AssetsPage } from "@/components/erp/admin-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/assets");

export default function Page() {
  return <AssetsPage />;
}
