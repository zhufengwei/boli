import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CmsProductDetail } from "@/components/CmsProductDetail";
import { ModelDetail } from "@/components/ModelDetail";
import { findModelBySlug } from "@/lib/catalog";
import { getCmsProductBySlug, getModelImage } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const model = findModelBySlug(slug);
  if (model) {
    return {
      title: model.code,
      description: `Catalog model ${model.code} from the Xintyiyuan Glass collection. Specifications and compliance documents are confirmed on inquiry.`,
    };
  }
  const product = await getCmsProductBySlug(slug);
  return {
    title: product ? product.name : "Catalog model",
    description: product?.summary,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const model = findModelBySlug(slug);
  if (model) {
    const modelImage = await getModelImage(model.code);
    return <ModelDetail code={model.code} modelImage={modelImage} />;
  }
  const product = await getCmsProductBySlug(slug);
  if (!product) notFound();
  return <CmsProductDetail product={product} />;
}
