import type { Metadata } from "next";
import { ProductCollections } from "@/components/home/ProductCollections";
import { getPublishedProducts } from "@/lib/cms";

export const metadata: Metadata = { title: "Product directory" };
export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const products = await getPublishedProducts();
  return (
    <div className="catalog-page">
      <ProductCollections asPage products={products} />
    </div>
  );
}
