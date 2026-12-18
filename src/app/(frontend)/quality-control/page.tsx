import type { Metadata } from "next";
import { QualitySection } from "@/components/home/QualitySection";

export const metadata: Metadata = { title: "Quality control" };

export default function QualityPage() {
  return (
    <div className="subpage">
      <QualitySection asPage />
    </div>
  );
}
