import { PreferencesPage } from "@/components/erp/admin-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/settings/preferences");

export default function Page() {
  return <PreferencesPage />;
}
