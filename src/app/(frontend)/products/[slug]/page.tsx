import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ModelDetail } from "@/components/ModelDetail";
import { findModelBySlug } from "@/lib/catalog";
import { getModelImage } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const model = findModelBySlug(slug);
  return {
    title: model ? model.code : "Catalog model",
    description: model
      ? `Catalog model ${model.code} from the Xintyiyuan Glass collection. Specifications and compliance documents are confirmed on inquiry.`
      : undefined,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const model = findModelBySlug(slug);
  if (!model) notFound();
  const modelImage = await getModelImage(model.code);
  return <ModelDetail code={model.code} modelImage={modelImage} />;
}
