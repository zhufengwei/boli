"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { CmsImage } from "@/components/CmsImage";
import { CollectionMark } from "@/components/visuals/CollectionMark";
import {
  catalogStatsForSeries,
  collectionAnchorId,
  collectionCount,
  findCatalogCollectionByCode,
  interpolateCatalogStats,
  modelHref,
  modelRangeLabel,
  modelsForCollection,
} from "@/lib/catalog";

export function ProductCollections({ asPage = false }: { asPage?: boolean }) {
  const { t, series } = useLanguage();
  const stats = catalogStatsForSeries(series);
  const Heading = asPage ? "h1" : "h2";

  return (
    <section id="products" className="section catalog-section" aria-labelledby="catalog-title">
      <div className="container">
        <div className="catalog-head">
          <div>
            <p className="kicker">{t.catalog.kicker}</p>
            <Heading id="catalog-title" className="display section-title">
              {interpolateCatalogStats(t.catalog.title, stats)}
            </Heading>
          </div>
          <p className="section-lead">{t.catalog.body}</p>
        </div>

        <nav className="collection-jump" aria-label={t.catalog.indexLabel}>
          {series.map((item) => {
            const catalogCollection = findCatalogCollectionByCode(item.code);
            return (
              <a key={item.id} href={`#${collectionAnchorId(item.id)}`}>
                <span>{item.name}</span>
                <span className="mono">
                  {catalogCollection ? modelRangeLabel(catalogCollection) : item.code}
                </span>
              </a>
            );
          })}
        </nav>

        <div className="collection-list">
          {series.map((item) => {
            const catalogCollection = findCatalogCollectionByCode(item.code);
            const models = catalogCollection ? modelsForCollection(catalogCollection) : [];
            const name = item.name;
            const anchor = collectionAnchorId(item.id);
            const titleId = `${anchor}-title`;

            return (
              <article key={item.id} id={anchor} className="collection-block" aria-labelledby={titleId}>
                <header className="collection-info">
                  {item.image ? (
                    <CmsImage
                      className="collection-photo"
                      image={item.image}
                      alt={item.imageAlt || name}
                    />
                  ) : catalogCollection ? (
                    <CollectionMark id={catalogCollection.id} label={t.catalog.seriesMarkAria} />
                  ) : (
                    <span className="collection-mark collection-mark-code" aria-hidden="true">
                      {item.code}
                    </span>
                  )}
                  <h3 id={titleId} className="display collection-name">
                    {name}
                  </h3>
                  <p className="collection-desc">{item.description}</p>
                  <p className="collection-meta">
                    {catalogCollection ? (
                      <>
                        <span>
                          {t.catalog.rangeLabel}{" "}
                          <strong className="mono">{modelRangeLabel(catalogCollection)}</strong>
                        </span>
                        <span>
                          <strong>{collectionCount(catalogCollection)}</strong> {t.catalog.countUnit}
                        </span>
                      </>
                    ) : (
                      <span className="mono">{item.code}</span>
                    )}
                  </p>
                </header>

                <div className="collection-models">
                  {models.length > 0 ? (
                    <>
                      <h4 className="sr-only">
                        {name} — {t.catalog.modelListLabel}
                      </h4>
                      <ul className="model-grid" aria-label={`${name} ${t.catalog.modelListLabel}`}>
                        {models.map((code) => (
                          <li key={code}>
                            <Link
                              className="model-chip"
                              href={modelHref(code)}
                              aria-label={`${code} — ${name}`}
                            >
                              {code}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <p className="collection-desc">{t.catalog.modelsPending}</p>
                  )}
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
