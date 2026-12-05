import { DocumentsPage } from "@/components/erp/admin-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/documents");

export default function Page() {
  return <DocumentsPage />;
}
