import { ApprovalsPage } from "@/components/erp/admin-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/approvals/history");

export default function Page() {
  return <ApprovalsPage history />;
}
