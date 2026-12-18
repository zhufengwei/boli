import { HomePage } from "@/components/home/HomePage";
import { getPublishedProducts } from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function Page() {
  const products = await getPublishedProducts();
  const featuredProducts = products.filter((product) => product.featured);
  return <HomePage products={products} featuredProducts={featuredProducts} />;
}
