"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { CmsImage } from "@/components/CmsImage";
import { CollectionMark } from "@/components/visuals/CollectionMark";
import {
  CATALOG_COLLECTIONS,
  collectionAnchorId,
  collectionCount,
  modelHref,
  modelRangeLabel,
  modelsForCollection,
} from "@/lib/catalog";

export function ProductCollections({ asPage = false }: { asPage?: boolean }) {
  const { t, assets } = useLanguage();
  const Heading = asPage ? "h1" : "h2";

  return (
    <section id="products" className="section catalog-section" aria-labelledby="catalog-title">
      <div className="container">
        <div className="catalog-head">
          <div>
            <p className="kicker">{t.catalog.kicker}</p>
            <Heading id="catalog-title" className="display section-title">
              {t.catalog.title}
            </Heading>
          </div>
          <p className="section-lead">{t.catalog.body}</p>
        </div>

        <nav className="collection-jump" aria-label={t.catalog.indexLabel}>
          {CATALOG_COLLECTIONS.map((collection) => (
            <a key={collection.id} href={`#${collectionAnchorId(collection.id)}`}>
              <span>{t.catalog.collections[collection.id].name}</span>
              <span className="mono">{modelRangeLabel(collection)}</span>
            </a>
          ))}
        </nav>

        <div className="collection-list">
          {CATALOG_COLLECTIONS.map((collection) => {
            const models = modelsForCollection(collection);
            const collectionCopy = t.catalog.collections[collection.id];
            const name = collectionCopy.name;
            const image = assets.collections?.[collection.id];
            const anchor = collectionAnchorId(collection.id);
            const titleId = `${anchor}-title`;

            return (
              <article key={collection.id} id={anchor} className="collection-block" aria-labelledby={titleId}>
                <header className="collection-info">
                  {image ? (
                    <CmsImage
                      className="collection-photo"
                      image={image}
                      alt={collectionCopy.imageAlt || name}
                    />
                  ) : (
                    <CollectionMark id={collection.id} label={t.catalog.seriesMarkAria} />
                  )}
                  <h3 id={titleId} className="display collection-name">
                    {name}
                  </h3>
                  <p className="collection-desc">{collectionCopy.description}</p>
                  <p className="collection-meta">
                    <span>
                      {t.catalog.rangeLabel} <strong className="mono">{modelRangeLabel(collection)}</strong>
                    </span>
                    <span>
                      <strong>{collectionCount(collection)}</strong> {t.catalog.countUnit}
                    </span>
                  </p>
                </header>

                <div className="collection-models">
                  <h4 className="sr-only">
                    {name} — {t.catalog.modelListLabel}
                  </h4>
                  <ul className="model-grid" aria-label={`${name} ${t.catalog.modelListLabel}`}>
                    {models.map((code) => (
                      <li key={code}>
                        <Link className="model-chip" href={modelHref(code)} aria-label={`${code} — ${name}`}>
                          {code}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>

        <p className="section-note">{t.catalog.note}</p>
      </div>
    </section>
  );
}
