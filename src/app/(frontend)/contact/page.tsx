import type { Metadata } from "next";
import { ContactSection } from "@/components/home/ContactSection";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="subpage">
      <ContactSection initialProduct={params.product ?? ""} sourcePage="contact" asPage />
    </div>
  );
}
