import { RolesPage } from "@/components/erp/admin-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/settings/roles");

export default function Page() {
  return <RolesPage />;
}
