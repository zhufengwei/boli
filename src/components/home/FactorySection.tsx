"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { CmsImage } from "@/components/CmsImage";
import { ProductionLineDiagram } from "@/components/visuals/ProductionLineDiagram";

export function FactorySection({ asPage = false }: { asPage?: boolean }) {
  const { t, assets } = useLanguage();
  const Heading = asPage ? "h1" : "h2";

  return (
    <section id="factory" className="section factory-section factory-dark" aria-labelledby="factory-title">
      <div className="container">
        <div className="factory-top">
          <div>
            <p className="kicker kicker-light">{t.factory.kicker}</p>
            <Heading id="factory-title" className="display section-title section-title-light">
              {t.factory.title}
            </Heading>
            <p className="section-lead section-lead-light">{t.factory.lead}</p>
          </div>

          <figure className="factory-figure">
            <div className="diagram-frame">
              {assets.factory ? (
                <CmsImage className="factory-photo" image={assets.factory} alt={t.factory.visualAria} />
              ) : (
                <ProductionLineDiagram label={t.factory.visualAria} />
              )}
            </div>
            <figcaption>
              <p className="visual-caption visual-caption-dark">{t.factory.visualCaption}</p>
              <ol className="diagram-legend">
                {t.factory.diagramSteps.map((step, index) => (
                  <li key={step}>
                    <span className="mono">{String(index + 1).padStart(2, "0")}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </figcaption>
          </figure>
        </div>

        <div className="pillar-grid">
          {t.factory.pillars.map((pillar) => (
            <article key={pillar.title} className="pillar">
              <h3 className="display pillar-title">{pillar.title}</h3>
              <p>{pillar.body}</p>
            </article>
          ))}
        </div>

        <div className="process-block">
          <h3 className="display process-title">{t.factory.processTitle}</h3>
          <ol className="process-grid">
            {t.factory.process.map((step) => (
              <li key={step.step} className="process-step">
                <span className="mono process-number">{step.step}</span>
                <h4>{step.title}</h4>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
          <p className="capacity-note">{t.factory.capacityNote}</p>
        </div>
      </div>
    </section>
  );
}
