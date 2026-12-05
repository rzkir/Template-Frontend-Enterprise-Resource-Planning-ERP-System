import { WorkflowsPage } from "@/components/erp/admin-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/settings/workflows");

export default function Page() {
  return <WorkflowsPage />;
}
