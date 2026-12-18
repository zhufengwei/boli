"use client";

import Link from "next/link";
import { CmsImage } from "@/components/CmsImage";
import { useLanguage } from "@/components/LanguageProvider";
import type { CmsProduct } from "@/lib/site-content";

/**
 * 首页产品卡片：产品分类板块与精选产品区共用同一套卡片样式。
 */
export function ProductCard({
  product,
  headingLevel = "h3",
}: {
  product: CmsProduct;
  headingLevel?: "h3" | "h4";
}) {
  const { t } = useLanguage();
  const href = `/products/${encodeURIComponent(product.slug)}`;
  const Heading = headingLevel;

  return (
    <article className="featured-product-card">
      <Link className="featured-product-media" href={href} aria-label={product.name}>
        {product.heroImage ? (
          <CmsImage
            className="featured-product-photo"
            image={product.heroImage}
            alt={product.heroImage.alt || product.name}
          />
        ) : (
          <span className="featured-product-placeholder">{product.name}</span>
        )}
      </Link>
      <div className="featured-product-body">
        {product.seriesName && <p className="featured-product-series">{product.seriesName}</p>}
        <Heading className="display featured-product-name">
          <Link href={href}>{product.name}</Link>
        </Heading>
        {product.summary && <p className="featured-product-summary">{product.summary}</p>}
        <Link className="featured-product-link" href={href}>
          {t.featured.viewProduct} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
