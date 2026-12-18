"use client";

import Link from "next/link";
import { CmsImage } from "@/components/CmsImage";
import { useLanguage } from "@/components/LanguageProvider";
import type { CmsProduct } from "@/lib/site-content";

export function CmsProductDetail({ product }: { product: CmsProduct }) {
  const { t } = useLanguage();
  const labels = t.pages.modelDetail;
  const featured = t.featured;

  const specRows = [
    { label: labels.materialLabel, value: product.material },
    { label: labels.capacityLabel, value: product.capacity },
    { label: labels.dimensionsLabel, value: product.dimensions },
    { label: labels.weightLabel, value: product.weight },
    { label: labels.customizationLabel, value: product.customization },
    { label: labels.moqLabel, value: product.moq },
  ].filter((row): row is { label: string; value: string } => Boolean(row.value));

  return (
    <div className="model-page">
      <div className="container">
        <Link className="model-back" href="/products">
          <span aria-hidden="true">←</span> {labels.back}
        </Link>

        <div className="model-layout">
          <div className="model-visual-column">
            <div className="model-visual">
              <p className="model-visual-kicker">{product.seriesName || featured.productEyebrow}</p>
              <p className="model-code-large">{product.name}</p>
              {product.seriesName && (
                <p className="model-series-name">{product.seriesName}</p>
              )}
            </div>
            {product.heroImage && (
              <figure className="model-product-figure">
                <CmsImage
                  className="model-product-photo"
                  image={product.heroImage}
                  alt={product.heroImage.alt || product.name}
                />
              </figure>
            )}
          </div>

          <div className="model-detail">
            <p className="kicker">{featured.productEyebrow}</p>
            <h1 className="display model-heading">{product.name}</h1>
            {product.summary && <p className="model-note">{product.summary}</p>}

            {specRows.length > 0 && (
              <>
                <h2 className="panel-label">{featured.specsTitle}</h2>
                <dl className="model-specs">
                  {specRows.map((row) => (
                    <div key={row.label}>
                      <dt>{row.label}</dt>
                      <dd>{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}

            {product.styles.length > 0 && (
              <div className="model-more model-styles">
                <h2 className="panel-label">{featured.stylesTitle}</h2>
                <ul className="model-style-grid">
                  {product.styles.map((style, index) => (
                    <li key={`${product.id}-style-${index}`} className="model-style-card">
                      {style.image && (
                        <CmsImage
                          className="model-style-photo"
                          image={style.image}
                          alt={style.image.alt || style.name}
                        />
                      )}
                      <div className="model-style-body">
                        <p className="display model-style-name">{style.name}</p>
                        {style.code && <p className="model-style-code mono">{style.code}</p>}
                        {style.description && (
                          <p className="model-style-desc">{style.description}</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="model-actions">
              <Link
                className="button button-primary"
                href={`/contact?product=${encodeURIComponent(product.name)}`}
              >
                {featured.inquiryCta}
              </Link>
            </div>

            {product.gallery.length > 0 && (
              <div className="model-more">
                <h2 className="panel-label">{labels.productImageGallery || featured.specsTitle}</h2>
                <ul className="model-product-gallery">
                  {product.gallery.map((item, index) => (
                    <li key={`${product.id}-${index}`}>
                      <CmsImage
                        className="model-product-gallery-photo"
                        image={item.image}
                        alt={item.alt || item.image.alt || product.name}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
