import type { Metadata } from "next";
import { FactoryPage } from "@/components/FactoryPage";
import { getFactoryPageContent } from "@/lib/cms";

export const metadata: Metadata = { title: "Factory" };

export default async function FactoryPageRoute() {
  const content = await getFactoryPageContent();
  return <FactoryPage content={content} />;
}
