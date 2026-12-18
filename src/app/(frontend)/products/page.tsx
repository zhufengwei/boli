import type { Metadata } from "next";
import { ProductCollections } from "@/components/home/ProductCollections";

export const metadata: Metadata = { title: "Product directory" };

export default function ProductsPage() {
  return (
    <div className="catalog-page">
      <ProductCollections asPage />
    </div>
  );
}
