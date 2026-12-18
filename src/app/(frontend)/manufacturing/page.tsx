import type { Metadata } from "next";
import { FactorySection } from "@/components/home/FactorySection";

export const metadata: Metadata = { title: "Manufacturing" };

export default function ManufacturingPage() {
  return (
    <div className="subpage">
      <FactorySection asPage />
    </div>
  );
}
