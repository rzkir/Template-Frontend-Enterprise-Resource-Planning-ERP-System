import { NewEmployeePage } from "@/components/erp/hr-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/hr/employees/new");

export default function Page() {
  return <NewEmployeePage />;
}
