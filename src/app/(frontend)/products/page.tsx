import type { Metadata } from "next";
import { ProductGrid } from "@/components/ProductGrid";
export const metadata: Metadata = { title: "Products" };
export default function ProductsPage() {
  return <div className="page-shell"><div className="page-intro"><p className="eyebrow">THE COLLECTION</p><h1>Products with<br /><em>purposeful form.</em></h1><p>Browse the collection and share the specifications you are looking for. Product details and availability are confirmed project by project.</p></div><ProductGrid /><p className="notice">Product imagery and specifications shown here are presentation placeholders until approved customer materials are supplied.</p></div>;
}