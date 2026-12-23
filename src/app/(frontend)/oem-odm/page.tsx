import type { Metadata } from "next";
import { OemOdmPage } from "@/components/OemOdmPage";

export const metadata: Metadata = { title: "OEM / ODM" };

export default function OemPage() {
  return <OemOdmPage />;
}
