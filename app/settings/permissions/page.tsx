import { PermissionsPage } from "@/components/erp/admin-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/settings/permissions");

export default function Page() {
  return <PermissionsPage />;
}
