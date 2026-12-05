import type { Metadata } from "next";

import { EmployeeDetailPage } from "@/components/erp/hr-pages";

import { detailMetadata, employeeDetailTitle } from "@/hooks/metadata";

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { title, description } = employeeDetailTitle(decodeURIComponent(slug));
  return detailMetadata(title, "hr", description);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <EmployeeDetailPage id={decodeURIComponent(slug)} />;
}
