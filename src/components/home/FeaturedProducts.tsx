"use client";

import Link from "next/link";
import { CmsImage } from "@/components/CmsImage";
import { useLanguage } from "@/components/LanguageProvider";
import type { CmsProduct } from "@/lib/site-content";

export function FeaturedProducts({ products }: { products: CmsProduct[] }) {
  const { t } = useLanguage();
  if (products.length === 0) return null;

  return (
    <section
      id="featured-products"
      className="section featured-products-section"
      aria-labelledby="featured-products-title"
    >
      <div className="container">
        <div className="catalog-head">
          <div>
            <p className="kicker">{t.featured.kicker}</p>
            <h2 id="featured-products-title" className="display section-title">
              {t.featured.title}
            </h2>
          </div>
          <p className="section-lead">{t.featured.body}</p>
        </div>

        <ul className="featured-product-grid">
          {products.map((product) => {
            const href = `/products/${encodeURIComponent(product.slug)}`;
            return (
              <li key={product.id}>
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
                    {product.categoryName && (
                      <p className="featured-product-category">{product.categoryName}</p>
                    )}
                    <h3 className="display featured-product-name">
                      <Link href={href}>{product.name}</Link>
                    </h3>
                    {product.summary && (
                      <p className="featured-product-summary">{product.summary}</p>
                    )}
                    <Link className="featured-product-link" href={href}>
                      {t.featured.viewProduct} <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
