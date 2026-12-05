import { CompanyPage } from "@/components/erp/admin-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/settings/company");

export default function Page() {
  return <CompanyPage />;
}
