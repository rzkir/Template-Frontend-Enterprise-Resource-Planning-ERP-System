import { redirect } from "next/navigation";

import { meta } from "@/hooks/metadata";

export const metadata = meta("/dashboard");

export default function Home() {
  redirect("/dashboard");
}
