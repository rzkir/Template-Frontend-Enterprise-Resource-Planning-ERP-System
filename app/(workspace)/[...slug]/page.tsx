import { WorkspaceRouter } from "@/components/erp/router";

export const instant = false;

export default async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  return <WorkspaceRouter slug={slug} />;
}
