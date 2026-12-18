import type { Metadata } from "next";
import "../globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: { default: "Glassware | Crafted for Everyday Moments", template: "%s | Glassware" },
  description: "Explore glassware collections and discuss OEM and ODM projects with our team.",
};

export default function FrontendLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <><Header /><main>{children}</main><Footer /></>;
}