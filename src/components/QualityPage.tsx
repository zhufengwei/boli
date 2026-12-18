"use client";

import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { CmsImage } from "@/components/CmsImage";
import { useLanguage } from "@/components/LanguageProvider";
import type { FactoryFileAsset, FactoryImageAsset } from "@/lib/factory-types";
import { dictionaries } from "@/lib/i18n";
import { mergeDictionary, type SiteContent } from "@/lib/site-content";

const MODULE_ORDER = [
  "approach",
  "process",
  "inspection",
  "lab",
  "certifications",
  "reports",
  "exportStandards",
  "audits",
  "traceability",
  "faq",
] as const;

const MODULE_IDS: Record<(typeof MODULE_ORDER)[number], string> = {
  approach: "quality-approach",
  process: "quality-process",
  inspection: "quality-inspection",
  lab: "quality-lab",
  certifications: "quality-certifications",
  reports: "quality-reports",
  exportStandards: "quality-export-standards",
  audits: "quality-audits",
  traceability: "quality-traceability",
  faq: "quality-faq",
};

function StatusTag({ status, pendingLabel }: { status: string; pendingLabel: string }) {
  const isPending = status === "pending";
  return (
    <span className={`factory-tag${isPending ? " is-pending" : ""}`}>
      {isPending ? pendingLabel : status}
    </span>
  );
}

function DocumentMark() {
  return (
    <svg
      className="factory-doc-icon"
      viewBox="0 0 48 48"
      width="44"
      height="44"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 7h16l8 8v26H12z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M28 7v8h8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M17 24h14M17 29h14M17 34h9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function DownloadLink({ file, label }: { file: FactoryFileAsset; label: string }) {
  const external = /^https?:\/\//i.test(file.url);
  return (
    <a
      className="factory-download"
      href={file.url}
      {...(external
        ? { target: "_blank", rel: "noopener noreferrer" }
        : { download: file.filename ?? "" })}
    >
      <span>{label}</span>
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
        <path
          d="M8 2v8m0 0L4.8 6.8M8 10l3.2-3.2M3 13h10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </a>
  );
}

interface DocMeta {
  label: string;
  value?: string;
}

function DocCard({
  title,
  thumbnail,
  meta,
  summary,
  file,
  downloadLabel,
}: {
  title: string;
  thumbnail?: FactoryImageAsset;
  meta: DocMeta[];
  summary?: string;
  file?: FactoryFileAsset;
  downloadLabel: string;
}) {
  const rows = meta.filter((row) => Boolean(row.value));
  return (
    <article className="factory-doc-card">
      <div className="factory-doc-thumb">
        {thumbnail ? (
          <CmsImage className="factory-doc-photo" image={thumbnail} alt={thumbnail.alt || title} />
        ) : (
          <DocumentMark />
        )}
      </div>
      <div className="factory-doc-body">
        <h3>{title}</h3>
        {rows.length > 0 && (
          <div className="factory-doc-meta">
            {rows.map((row) => (
              <p key={row.label} className="factory-doc-meta-line">
                <span>{row.label}</span>
                <strong>{row.value}</strong>
              </p>
            ))}
          </div>
        )}
        {summary && <p className="factory-doc-summary">{summary}</p>}
        {file && <DownloadLink file={file} label={downloadLabel} />}
      </div>
    </article>
  );
}

function QualityModule({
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

export function QualityPage({ content }: { content?: SiteContent } = {}) {
  const { t, lang } = useLanguage();
  const p = useMemo(() => {
    const override = content?.[lang];
    if (!override) return t.qualityPage;
    return mergeDictionary(dictionaries[lang], override).qualityPage;
  }, [content, lang, t]);
  const m = p.modules;

  return (
    <div className="factory-page quality-page">
      <section className="factory-hero" aria-labelledby="quality-page-title">
        <div className="container">
          <div className="factory-hero-grid">
            <div>
              <p className="kicker kicker-light">{p.kicker}</p>
              <h1 id="quality-page-title" className="display factory-hero-title">
                {p.title}
              </h1>
              <p className="factory-hero-lead">{p.lead}</p>
            </div>

            <aside className="factory-glance" aria-labelledby="quality-glance-title">
              <h2 id="quality-glance-title" className="factory-glance-title">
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
          <QualityModule id={MODULE_IDS.approach} number="01" title={m.approach.title} lead={m.approach.lead}>
            <div className="factory-card-grid">
              {p.approachItems.map((item) => (
                <article key={item.title} className="factory-info-card">
                  <div className="factory-info-card-head">
                    <h3>{item.title}</h3>
                    {item.status && <StatusTag status={item.status} pendingLabel={p.pending} />}
                  </div>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
            <p className="factory-note">{m.approach.note}</p>
          </QualityModule>

          <QualityModule id={MODULE_IDS.process} number="02" title={m.process.title} lead={m.process.lead}>
            {p.processSteps.length > 0 ? (
              <ol className="factory-process quality-process">
                {p.processSteps.map((step, index) => {
                  const hasDetails = Boolean(step.inspectionPoints || step.method || step.record);
                  return (
                    <li key={`${step.step ?? index}-${step.title}`} className="factory-process-step quality-process-step">
                      <span className="mono factory-process-number">
                        {step.step ?? String(index + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <h3>{step.title}</h3>
                        <p>{step.body}</p>
                        {hasDetails && (
                          <dl className="quality-step-details">
                            {step.inspectionPoints && (
                              <div>
                                <dt>{m.process.pointsLabel}</dt>
                                <dd>{step.inspectionPoints}</dd>
                              </div>
                            )}
                            {step.method && (
                              <div>
                                <dt>{m.process.methodLabel}</dt>
                                <dd>{step.method}</dd>
                              </div>
                            )}
                            {step.record && (
                              <div>
                                <dt>{m.process.recordLabel}</dt>
                                <dd>{step.record}</dd>
                              </div>
                            )}
                          </dl>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="factory-empty-state">{m.process.empty}</p>
            )}
            <p className="factory-note">{m.process.note}</p>
          </QualityModule>

          <QualityModule
            id={MODULE_IDS.inspection}
            number="03"
            title={m.inspection.title}
            lead={m.inspection.lead}
          >
            {p.inspectionItems.length > 0 ? (
              <div className="factory-table-wrap">
                <table className="factory-table quality-inspection-table">
                  <caption className="sr-only">{m.inspection.title}</caption>
                  <thead>
                    <tr>
                      {m.inspection.columns.map((column) => (
                        <th key={column} scope="col">
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {p.inspectionItems.map((row) => (
                      <tr key={row.id ?? row.item}>
                        <td>{row.item}</td>
                        <td>
                          {row.method ?? <span className="factory-tag is-pending">{p.pending}</span>}
                        </td>
                        <td>
                          {row.criteria ?? <span className="factory-tag is-pending">{p.pending}</span>}
                        </td>
                        <td>
                          {row.record ?? <span className="factory-tag is-pending">{p.pending}</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="factory-empty-state">{m.inspection.empty}</p>
            )}
            <p className="factory-note">{m.inspection.note}</p>
          </QualityModule>

          <QualityModule id={MODULE_IDS.lab} number="04" title={m.lab.title} lead={m.lab.lead}>
            <div className="quality-lab-section">
              {p.labPhotos.length > 0 ? (
                <div className="factory-media-grid">
                  {p.labPhotos.map((photo) => {
                    const photoMeta = [photo.location, photo.takenAt].filter(Boolean).join(" · ");
                    return (
                      <figure key={photo.id ?? photo.title} className="factory-photo-figure">
                        <div className="factory-photo-frame">
                          <CmsImage
                            className="factory-photo-img"
                            image={photo.image}
                            alt={photo.image.alt || photo.title}
                          />
                        </div>
                        <figcaption>
                          <strong>{photo.title}</strong>
                          {photo.description && <span>{photo.description}</span>}
                          {photoMeta && <span className="factory-media-meta">{photoMeta}</span>}
                        </figcaption>
                      </figure>
                    );
                  })}
                </div>
              ) : (
                <p className="factory-empty-state">{m.lab.empty}</p>
              )}
            </div>

            <div className="quality-lab-section">
              <h3 className="quality-subtitle">{m.lab.equipmentTitle}</h3>
              <div className="factory-table-wrap">
                <table className="factory-table quality-equipment-table">
                  <caption className="sr-only">{m.lab.equipmentTitle}</caption>
                  <thead>
                    <tr>
                      {m.lab.equipmentColumns.map((column) => (
                        <th key={column} scope="col">
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {p.labEquipment.length > 0 ? (
                      p.labEquipment.map((item) => (
                        <tr key={item.id ?? item.name}>
                          <td>{item.name}</td>
                          <td>{item.brand ?? <span className="factory-tag is-pending">{p.pending}</span>}</td>
                          <td>{item.model ?? <span className="factory-tag is-pending">{p.pending}</span>}</td>
                          <td>{item.purpose ?? <span className="factory-tag is-pending">{p.pending}</span>}</td>
                          <td>
                            {item.image ? (
                              <CmsImage
                                className="factory-equipment-photo"
                                image={item.image}
                                alt={item.image.alt || item.name}
                              />
                            ) : (
                              <span className="factory-tag is-pending">{p.pending}</span>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        {m.lab.equipmentColumns.map((column) => (
                          <td key={column}>
                            <span className="factory-tag is-pending">{p.pending}</span>
                          </td>
                        ))}
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            <p className="factory-note">{m.lab.note}</p>
          </QualityModule>

          <QualityModule
            id={MODULE_IDS.certifications}
            number="05"
            title={m.certifications.title}
            lead={m.certifications.lead}
          >
            {p.certifications.length > 0 ? (
              <div className="factory-doc-grid">
                {p.certifications.map((cert) => (
                  <DocCard
                    key={cert.id ?? cert.title}
                    title={cert.title}
                    thumbnail={cert.thumbnail}
                    summary={cert.summary}
                    meta={[
                      { label: m.certifications.issuerLabel, value: cert.issuer },
                      { label: m.certifications.numberLabel, value: cert.certificateNumber },
                      { label: m.certifications.scopeLabel, value: cert.scope },
                      { label: m.certifications.validUntilLabel, value: cert.validUntil },
                    ]}
                    file={cert.file}
                    downloadLabel={m.certifications.download}
                  />
                ))}
              </div>
            ) : (
              <p className="factory-empty-state">{m.certifications.empty}</p>
            )}
            <p className="factory-note">{m.certifications.note}</p>
          </QualityModule>

          <QualityModule id={MODULE_IDS.reports} number="06" title={m.reports.title} lead={m.reports.lead}>
            {p.reports.length > 0 ? (
              <div className="factory-doc-grid">
                {p.reports.map((report) => (
                  <DocCard
                    key={report.id ?? report.title}
                    title={report.title}
                    thumbnail={report.thumbnail}
                    summary={report.summary}
                    meta={[
                      { label: m.reports.typeLabel, value: report.reportType },
                      { label: m.reports.numberLabel, value: report.reportNumber },
                      { label: m.reports.labLabel, value: report.lab },
                      { label: m.reports.modelLabel, value: report.productModel },
                      { label: m.reports.materialLabel, value: report.material },
                      { label: m.reports.issuedLabel, value: report.issuedAt },
                      { label: m.reports.validUntilLabel, value: report.validUntil },
                    ]}
                    file={report.file}
                    downloadLabel={m.reports.download}
                  />
                ))}
              </div>
            ) : (
              <p className="factory-empty-state">{m.reports.empty}</p>
            )}
            <p className="factory-note">{m.reports.note}</p>
          </QualityModule>

          <QualityModule
            id={MODULE_IDS.exportStandards}
            number="07"
            title={m.exportStandards.title}
            lead={m.exportStandards.lead}
          >
            {p.exportStandards.length > 0 ? (
              <div className="factory-card-grid">
                {p.exportStandards.map((item) => (
                  <article key={item.id ?? item.standard} className="factory-info-card">
                    <div className="factory-info-card-head">
                      <h3>{item.standard}</h3>
                      {item.market && <span className="factory-tag">{item.market}</span>}
                    </div>
                    {item.requirement && <p>{item.requirement}</p>}
                    {item.documents && (
                      <p className="factory-info-docs">
                        <strong>{m.exportStandards.documentsLabel}:</strong> {item.documents}
                      </p>
                    )}
                    {item.file && <DownloadLink file={item.file} label={m.exportStandards.download} />}
                  </article>
                ))}
              </div>
            ) : (
              <p className="factory-empty-state">{m.exportStandards.empty}</p>
            )}
            <p className="factory-note">{m.exportStandards.note}</p>
          </QualityModule>

          <QualityModule id={MODULE_IDS.audits} number="08" title={m.audits.title} lead={m.audits.lead}>
            {p.audits.length > 0 ? (
              <div className="factory-doc-grid">
                {p.audits.map((audit) => (
                  <DocCard
                    key={audit.id ?? audit.title}
                    title={audit.title}
                    summary={audit.summary}
                    meta={[
                      { label: m.audits.typeLabel, value: audit.auditType },
                      { label: m.audits.auditorLabel, value: audit.auditor },
                      { label: m.audits.dateLabel, value: audit.auditedAt },
                      { label: m.audits.resultLabel, value: audit.result },
                    ]}
                    file={audit.file}
                    downloadLabel={m.audits.download}
                  />
                ))}
              </div>
            ) : (
              <p className="factory-empty-state">{m.audits.empty}</p>
            )}
            <p className="factory-note">{m.audits.note}</p>
          </QualityModule>

          <QualityModule
            id={MODULE_IDS.traceability}
            number="09"
            title={m.traceability.title}
            lead={m.traceability.lead}
          >
            <div className="factory-card-grid">
              {p.traceabilityItems.map((item) => (
                <article key={item.title} className="factory-info-card">
                  <div className="factory-info-card-head">
                    <h3>{item.title}</h3>
                    {item.status && <StatusTag status={item.status} pendingLabel={p.pending} />}
                  </div>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
            <p className="factory-note">{m.traceability.note}</p>
          </QualityModule>

          <QualityModule id={MODULE_IDS.faq} number="10" title={m.faq.title} lead={m.faq.lead}>
            <dl className="quality-faq">
              {p.faqs.map((faq) => (
                <div key={faq.id ?? faq.question} className="quality-faq-item">
                  <dt>{faq.question}</dt>
                  <dd>{faq.answer}</dd>
                </div>
              ))}
            </dl>
            <p className="factory-note">{m.faq.note}</p>
            <div className="factory-actions">
              <Link className="button button-primary" href="/contact">
                {m.faq.ctaLabel}
              </Link>
            </div>
          </QualityModule>
        </div>
      </div>
    </div>
  );
}
