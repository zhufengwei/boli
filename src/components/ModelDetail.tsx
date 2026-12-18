"use client";

import Link from "next/link";
import { CmsImage } from "@/components/CmsImage";
import { useLanguage } from "@/components/LanguageProvider";
import { CollectionMark } from "@/components/visuals/CollectionMark";
import {
  findModelByCode,
  modelHref,
  modelsForCollection,
} from "@/lib/catalog";
import type { ModelImageAsset } from "@/lib/site-content";

export function ModelDetail({
  code,
  modelImage,
}: {
  code: string;
  modelImage?: ModelImageAsset;
}) {
  const { t, series, lang } = useLanguage();
  const model = findModelByCode(code);
  if (!model) return null;

  const collection = model.collection;
  const seriesItem = series.find(
    (item) => item.code.toUpperCase() === collection.prefix.toUpperCase(),
  );
  const collectionName =
    seriesItem?.name ??
    t.catalog.collections[collection.id as keyof typeof t.catalog.collections]?.name ??
    collection.prefix;
  const labels = t.pages.modelDetail;
  const otherModels = modelsForCollection(collection).filter((item) => item !== model.code);
  const imageAlt =
    modelImage?.alt?.[lang] ||
    modelImage?.image.alt ||
    labels.productImageAlt.replace("{code}", model.code);
  const imageCaption = modelImage?.caption?.[lang];

  const specRows = [
    { label: labels.materialLabel, value: labels.materialValue },
    { label: labels.capacityLabel, value: labels.confirmedOnInquiry },
    { label: labels.dimensionsLabel, value: labels.confirmedOnInquiry },
    { label: labels.weightLabel, value: labels.confirmedOnInquiry },
    { label: labels.customizationLabel, value: labels.customizationValue },
    { label: labels.moqLabel, value: labels.confirmedOnInquiry },
  ];

  return (
    <div className="model-page">
      <div className="container">
        <Link className="model-back" href="/products">
          <span aria-hidden="true">←</span> {labels.back}
        </Link>

        <div className="model-layout">
          <div className="model-visual-column">
            <div className="model-visual">
              <CollectionMark id={collection.id} label={t.catalog.seriesMarkAria} />
              <p className="model-code-large">{model.code}</p>
              <p className="model-series-name">{collectionName}</p>
              <p className="model-visual-caption">{labels.illustrativeNote}</p>
            </div>
            {modelImage ? (
              <figure className="model-product-figure">
                <CmsImage
                  className="model-product-photo"
                  image={modelImage.image}
                  alt={imageAlt}
                />
                {imageCaption && (
                  <figcaption className="model-product-caption">{imageCaption}</figcaption>
                )}
              </figure>
            ) : (
              <p className="model-product-empty">{labels.productImagePending}</p>
            )}
          </div>

          <div className="model-detail">
            <p className="kicker">{labels.eyebrow}</p>
            <h1 className="display model-heading">{collectionName}</h1>
            <p className="model-code-line">
              {labels.modelLabel}: {model.code}
            </p>

            <h2 className="panel-label">{labels.specsTitle}</h2>
            <dl className="model-specs">
              {specRows.map((row) => (
                <div key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>

            <p className="model-note">{labels.note}</p>

            <div className="model-actions">
              <Link
                className="button button-primary"
                href={`/contact?product=${encodeURIComponent(model.code)}`}
              >
                {labels.cta}
              </Link>
            </div>

            <div className="model-more">
              <h2 className="panel-label">{labels.moreInCollection}</h2>
              <ul className="model-grid">
                {otherModels.map((item) => (
                  <li key={item}>
                    <Link
                      className="model-chip"
                      href={modelHref(item)}
                      aria-label={`${item} — ${collectionName}`}
                    >
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
