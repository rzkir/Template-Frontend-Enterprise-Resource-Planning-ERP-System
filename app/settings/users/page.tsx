import { UsersPage } from "@/components/erp/admin-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/settings/users");

export default function Page() {
  return <UsersPage />;
}
