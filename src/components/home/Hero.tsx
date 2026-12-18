"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import {
  catalogStatsForSeries,
  collectionAnchorId,
  collectionCount,
  findCatalogCollectionByCode,
  interpolateCatalogStats,
  modelRangeLabel,
} from "@/lib/catalog";
import type { CmsProduct, HeroSlide } from "@/lib/site-content";

export function Hero({ products = [] }: { products?: CmsProduct[] }) {
  const { t, assets, series } = useLanguage();
  const stats = catalogStatsForSeries(series, products);
  const hasSeries = series.length > 0;
  const hasStatsPlaceholder = (value: string) => /\{(?:seriesCount|modelCount)\}/.test(value);
  const showPrimaryCta = hasSeries || !hasStatsPlaceholder(t.hero.primaryCta);
  const facts = hasSeries
    ? t.hero.facts
    : t.hero.facts.filter((fact) => !hasStatsPlaceholder(fact.value));
  const slides: HeroSlide[] = assets.heroSlides?.length
    ? assets.heroSlides
    : assets.hero
      ? [{ id: "legacy", image: assets.hero }]
      : [];

  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <div className="container hero-inner">
        <div className="hero-copy">
          <p className="kicker kicker-light">{t.hero.kicker}</p>
          <h1 id="hero-title" className="display hero-title">
            {t.hero.title}
          </h1>
          <p className="hero-body">{t.hero.body}</p>
          <div className="hero-actions">
            {showPrimaryCta && (
              <a className="button button-light" href="#products">
                {interpolateCatalogStats(t.hero.primaryCta, stats)}
              </a>
            )}
            <a className="button button-ghost" href="#contact">
              {t.hero.secondaryCta}
            </a>
          </div>
        </div>

        <div className="hero-visual">
          <HeroCarousel
            slides={slides}
            fallbackAlt={t.hero.visualAria}
            fallbackCaption={t.hero.visualCaption}
            labels={{
              label: t.hero.carouselLabel,
              prev: t.hero.carouselPrev,
              next: t.hero.carouselNext,
              goTo: t.hero.carouselGoTo,
            }}
          />

          {hasSeries && (
            <nav className="catalog-index" aria-label={t.hero.indexTitle}>
              <p className="catalog-index-title">{t.hero.indexTitle}</p>
              <ul>
                {series.map((item) => {
                  const catalogCollection = findCatalogCollectionByCode(item.code);
                  return (
                    <li key={item.id}>
                      <a href={`#${collectionAnchorId(item.id)}`}>
                        <span className="index-top">
                          <span className="index-code mono">
                            {catalogCollection ? modelRangeLabel(catalogCollection) : item.code}
                          </span>
                          {catalogCollection && (
                            <span className="index-count">
                              {collectionCount(catalogCollection)} {t.catalog.countUnit}
                            </span>
                          )}
                        </span>
                        <span className="index-name">{item.name}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
        </div>
      </div>

      <div className="container">
        <dl className="facts-ledger">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd className="display">{interpolateCatalogStats(fact.value, stats)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
