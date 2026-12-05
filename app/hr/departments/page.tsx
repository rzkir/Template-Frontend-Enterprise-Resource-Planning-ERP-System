import { DepartmentsPage } from "@/components/erp/hr-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/hr/departments");

export default function Page() {
  return <DepartmentsPage />;
}
