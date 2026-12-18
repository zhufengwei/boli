import type { Metadata } from "next";
import { FactoryPage } from "@/components/FactoryPage";

export const metadata: Metadata = { title: "Factory" };

export default function FactoryPageRoute() {
  return <FactoryPage />;
}
