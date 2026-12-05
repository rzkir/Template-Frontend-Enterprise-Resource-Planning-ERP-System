import { ProjectsPage } from "@/components/erp/project-pages";
import { meta } from "@/hooks/metadata";

export const metadata = meta("/dashboard/project");

export default function Page() {
  return <ProjectsPage />;
}
