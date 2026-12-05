import { PayrollPage } from "@/components/erp/hr-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/hr/payroll");

export default function Page() {
  return <PayrollPage />;
}
