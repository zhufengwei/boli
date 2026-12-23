import type { Metadata } from "next";
import { AboutPage } from "@/components/AboutPage";
import { getAboutPageContent } from "@/lib/cms";

export const metadata: Metadata = { title: "About Us" };

export default async function AboutPageRoute() {
  const content = await getAboutPageContent();
  return <AboutPage content={content} />;
}
