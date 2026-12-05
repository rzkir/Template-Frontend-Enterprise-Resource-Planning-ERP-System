import { LeavePage } from "@/components/erp/hr-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/hr/leave");

export default function Page() {
  return <LeavePage />;
}
