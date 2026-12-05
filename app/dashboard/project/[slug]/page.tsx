import type { Metadata } from "next";

import { ProjectDetailPage } from "@/components/erp/project-pages";

import { detailMetadata, projectDetailTitle } from "@/hooks/metadata";

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { title, description } = projectDetailTitle(decodeURIComponent(slug));
  return detailMetadata(title, "projects", description);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProjectDetailPage id={decodeURIComponent(slug)} />;
}
