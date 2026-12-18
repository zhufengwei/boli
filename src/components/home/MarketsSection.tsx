"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { CmsImage } from "@/components/CmsImage";
import { RouteDiagram } from "@/components/visuals/RouteDiagram";

export function MarketsSection() {
  const { t, assets } = useLanguage();

  return (
    <section id="markets" className="section markets-section" aria-labelledby="markets-title">
      <div className="container">
        <div className="markets-head">
          <div>
            <p className="kicker">{t.markets.kicker}</p>
            <h2 id="markets-title" className="display section-title">
              {t.markets.title}
            </h2>
          </div>
          <p className="section-lead">{t.markets.lead}</p>
        </div>

        <div className="markets-grid">
          <ul className="region-list">
            {t.markets.regions.map((region) => (
              <li key={region.name} className="region-item">
                <h3 className="display region-name">{region.name}</h3>
                <p>{region.detail}</p>
              </li>
            ))}
          </ul>

          <aside className="port-card" aria-label={t.markets.portLabel}>
            <p className="port-label">{t.markets.portLabel}</p>
            <p className="display port-name">{t.markets.portValue}</p>
            {assets.route ? (
              <CmsImage className="route-photo" image={assets.route} alt={t.markets.routeImageAlt} />
            ) : (
              <RouteDiagram />
            )}
            <p className="port-route">{t.markets.portNote}</p>
            <p className="port-caption">{t.markets.routeCaption}</p>
          </aside>
        </div>
      </div>
    </section>
  );
}
