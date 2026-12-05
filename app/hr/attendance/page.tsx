import { AttendancePage } from "@/components/erp/hr-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/hr/attendance");

export default function Page() {
  return <AttendancePage />;
}
