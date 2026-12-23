import type { Metadata } from "next";
import { QualityPage } from "@/components/QualityPage";
import { getQualityPageContent } from "@/lib/cms";

export const metadata: Metadata = { title: "Quality control" };

export default async function QualityPageRoute() {
  const content = await getQualityPageContent();
  return <QualityPage content={content} />;
}
