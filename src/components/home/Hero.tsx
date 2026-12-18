"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { CmsImage } from "@/components/CmsImage";
import { GlasswareScene } from "@/components/visuals/GlasswareScene";
import {
  collectionAnchorId,
  collectionCount,
  findCatalogCollectionByCode,
  modelRangeLabel,
} from "@/lib/catalog";

export function Hero() {
  const { t, assets, series } = useLanguage();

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
            <a className="button button-light" href="#products">
              {t.hero.primaryCta}
            </a>
            <a className="button button-ghost" href="#contact">
              {t.hero.secondaryCta}
            </a>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-stage">
            {assets.hero ? (
              <CmsImage className="hero-photo" image={assets.hero} alt={t.hero.visualAria} priority />
            ) : (
              <GlasswareScene label={t.hero.visualAria} />
            )}
          </div>
          <p className="visual-caption visual-caption-dark">{t.hero.visualCaption}</p>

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
        </div>
      </div>

      <div className="container">
        <dl className="facts-ledger">
          {t.hero.facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd className="display">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
