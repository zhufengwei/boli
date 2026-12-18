"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useLanguage } from "@/components/LanguageProvider";

const MODULE_ORDER = [
  "overview",
  "environment",
  "equipment",
  "process",
  "capacity",
  "rnd",
  "warehouse",
  "cooperation",
] as const;

const MODULE_IDS: Record<(typeof MODULE_ORDER)[number], string> = {
  overview: "factory-overview",
  environment: "factory-environment",
  equipment: "factory-equipment",
  process: "factory-process",
  capacity: "factory-capacity",
  rnd: "factory-rnd",
  warehouse: "factory-warehouse",
  cooperation: "factory-cooperation",
};

function StatusTag({ status, pendingLabel }: { status: string; pendingLabel: string }) {
  const isPending = status === "pending";
  return (
    <span className={`factory-tag${isPending ? " is-pending" : ""}`}>
      {isPending ? pendingLabel : status}
    </span>
  );
}

function PhotoMark() {
  return (
    <svg
      className="factory-placeholder-icon"
      viewBox="0 0 48 48"
      width="42"
      height="42"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="6" y="9" width="36" height="30" rx="3" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="17" cy="19" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 34l10-9 7 6 5-4 7 7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function FactoryModule({
  id,
  number,
  title,
  lead,
  children,
}: {
  id: string;
  number: string;
  title: string;
  lead: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="factory-module" aria-labelledby={`${id}-title`}>
      <header className="factory-module-head">
        <p className="mono factory-module-number">{number}</p>
        <h2 id={`${id}-title`} className="display factory-module-title">
          {title}
        </h2>
        <p className="factory-module-lead">{lead}</p>
      </header>
      <div className="factory-module-body">{children}</div>
    </section>
  );
}

export function FactoryPage() {
  const { t } = useLanguage();
  const p = t.factoryPage;
  const m = p.modules;

  return (
    <div className="factory-page">
      <section className="factory-hero" aria-labelledby="factory-page-title">
        <div className="container">
          <div className="factory-hero-grid">
            <div>
              <p className="kicker kicker-light">{p.kicker}</p>
              <h1 id="factory-page-title" className="display factory-hero-title">
                {p.title}
              </h1>
              <p className="factory-hero-lead">{p.lead}</p>
            </div>

            <aside className="factory-glance" aria-labelledby="factory-glance-title">
              <h2 id="factory-glance-title" className="factory-glance-title">
                {p.heroTitle}
              </h2>
              <dl className="factory-glance-facts">
                {p.heroFacts.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="factory-glance-status">
                <span className="factory-glance-status-label">{p.statusLabel}</span>
                {p.statusValue}
              </p>
            </aside>
          </div>

          <nav className="factory-jump" aria-label={p.jumpLabel}>
            {MODULE_ORDER.map((key, index) => (
              <a key={key} href={`#${MODULE_IDS[key]}`}>
                <span className="mono">{String(index + 1).padStart(2, "0")}</span>
                <span>{m[key].nav}</span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      <div className="factory-body">
        <div className="container">
          <FactoryModule id={MODULE_IDS.overview} number="01" title={m.overview.title} lead={m.overview.lead}>
            <p className="factory-copy">{m.overview.body}</p>
            <dl className="factory-facts">
              {m.overview.facts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </FactoryModule>

          <FactoryModule
            id={MODULE_IDS.environment}
            number="02"
            title={m.environment.title}
            lead={m.environment.lead}
          >
            <div className="factory-media-grid">
              {m.environment.photos.map((photo) => (
                <figure key={photo.title} className="factory-media-placeholder">
                  <div className="factory-placeholder-frame">
                    <PhotoMark />
                    <span className="factory-placeholder-state">{p.pending}</span>
                  </div>
                  <figcaption>
                    <strong>{photo.title}</strong>
                    <span>{photo.note}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="factory-note">{m.environment.note}</p>
          </FactoryModule>

          <FactoryModule
            id={MODULE_IDS.equipment}
            number="03"
            title={m.equipment.title}
            lead={m.equipment.lead}
          >
            <div className="factory-table-wrap">
              <table className="factory-table">
                <caption className="sr-only">{m.equipment.title}</caption>
                <thead>
                  <tr>
                    {m.equipment.columns.map((column) => (
                      <th key={column} scope="col">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {m.equipment.columns.map((column) => (
                      <td key={column}>
                        <span className="factory-tag is-pending">{p.pending}</span>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="factory-note">{m.equipment.note}</p>
          </FactoryModule>

          <FactoryModule id={MODULE_IDS.process} number="04" title={m.process.title} lead={m.process.lead}>
            <ol className="factory-process">
              {m.process.steps.map((step) => (
                <li key={step.step} className="factory-process-step">
                  <span className="mono factory-process-number">{step.step}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="factory-note">{m.process.note}</p>
          </FactoryModule>

          <FactoryModule
            id={MODULE_IDS.capacity}
            number="05"
            title={m.capacity.title}
            lead={m.capacity.lead}
          >
            <div className="factory-card-grid">
              {m.capacity.items.map((item) => (
                <article key={item.title} className="factory-info-card">
                  <div className="factory-info-card-head">
                    <h3>{item.title}</h3>
                    <StatusTag status={item.status} pendingLabel={p.pending} />
                  </div>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
            <p className="factory-note">{m.capacity.note}</p>
          </FactoryModule>

          <FactoryModule id={MODULE_IDS.rnd} number="06" title={m.rnd.title} lead={m.rnd.lead}>
            <div className="factory-card-grid">
              {m.rnd.items.map((item) => (
                <article key={item.title} className="factory-info-card">
                  <div className="factory-info-card-head">
                    <h3>{item.title}</h3>
                    <StatusTag status={item.status} pendingLabel={p.pending} />
                  </div>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
            <p className="factory-note">{m.rnd.note}</p>
          </FactoryModule>

          <FactoryModule
            id={MODULE_IDS.warehouse}
            number="07"
            title={m.warehouse.title}
            lead={m.warehouse.lead}
          >
            <div className="factory-card-grid">
              {m.warehouse.items.map((item) => (
                <article key={item.title} className="factory-info-card">
                  <div className="factory-info-card-head">
                    <h3>{item.title}</h3>
                    {item.status && <StatusTag status={item.status} pendingLabel={p.pending} />}
                  </div>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
            <p className="factory-note">{m.warehouse.note}</p>
          </FactoryModule>

          <FactoryModule
            id={MODULE_IDS.cooperation}
            number="08"
            title={m.cooperation.title}
            lead={m.cooperation.lead}
          >
            <div className="factory-card-grid">
              {m.cooperation.items.map((item) => (
                <article key={item.title} className="factory-info-card">
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
            <p className="factory-note">{m.cooperation.note}</p>
            <div className="factory-actions">
              <Link className="button button-primary" href="/oem-odm">
                {m.cooperation.oemCta}
              </Link>
              <Link className="button button-outline" href="/contact">
                {m.cooperation.contactCta}
              </Link>
            </div>
          </FactoryModule>
        </div>
      </div>
    </div>
  );
}
