import type { Metadata } from "next";
import { FactorySection } from "@/components/home/FactorySection";

export const metadata: Metadata = { title: "OEM / ODM" };

export default function OemPage() {
  return (
    <div className="subpage">
      <FactorySection asPage />
    </div>
  );
}
