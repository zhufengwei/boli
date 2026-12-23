"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { ProductCard } from "@/components/home/ProductCard";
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
          {products.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
