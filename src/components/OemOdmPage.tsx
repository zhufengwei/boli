"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

export function OemOdmPage() {
  const { t } = useLanguage();
  const p = t.oemPage;

  return (
    <div className="oem-page">
      <section className="oem-hero" aria-labelledby="oem-page-title">
        <div className="container">
          <p className="kicker kicker-light">{p.kicker}</p>
          <h1 id="oem-page-title" className="display oem-hero-title">
            {p.title}
          </h1>
          <p className="oem-hero-lead">{p.lead}</p>
          <div className="oem-hero-actions">
            <Link className="button button-light" href="/contact">
              {p.cta}
            </Link>
            <Link className="button button-ghost" href="/factory">
              {p.factoryCta}
            </Link>
          </div>
        </div>
      </section>

      <section className="section oem-section" aria-labelledby="oem-services-title">
        <div className="container">
          <div className="section-head">
            <h2 id="oem-services-title" className="display section-title">
              {p.servicesTitle}
            </h2>
          </div>
          <div className="oem-card-grid">
            {p.services.map((service, index) => (
              <article key={service.title} className="oem-card">
                <p className="mono oem-card-number">{String(index + 1).padStart(2, "0")}</p>
                <h3 className="display oem-card-title">{service.title}</h3>
                <p>{service.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section oem-section oem-section-alt" aria-labelledby="oem-scope-title">
        <div className="container">
          <div className="oem-split">
            <div>
              <h2 id="oem-scope-title" className="display section-title">
                {p.scopeTitle}
              </h2>
            </div>
            <div className="oem-scope-list">
              {p.scopeItems.map((item) => (
                <div key={item.title} className="oem-scope-item">
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section oem-section" aria-labelledby="oem-process-title">
        <div className="container">
          <div className="section-head">
            <h2 id="oem-process-title" className="display section-title">
              {p.processTitle}
            </h2>
          </div>
          <ol className="oem-process-grid">
            {p.process.map((step) => (
              <li key={step.step} className="oem-process-step">
                <span className="mono process-number">{step.step}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
          <p className="oem-note">{p.note}</p>
          <div className="oem-actions">
            <Link className="button button-primary" href="/contact">
              {p.cta}
            </Link>
            <Link className="button button-outline" href="/factory">
              {p.factoryCta}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
