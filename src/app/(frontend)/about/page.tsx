import type { Metadata } from "next";
import { CompanyProfile } from "@/components/home/CompanyProfile";

export const metadata: Metadata = { title: "Company profile" };

export default function AboutPage() {
  return (
    <div className="subpage">
      <CompanyProfile asPage />
    </div>
  );
}
