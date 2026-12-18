"use client";

import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { CmsImage } from "@/components/CmsImage";
import { useLanguage } from "@/components/LanguageProvider";
import type {
  FactoryFileAsset,
  FactoryImageAsset,
  FactoryProductionType,
  FactoryCapacityPeriod,
  FactoryOrderStatus,
  FactoryOrderTypeToken,
  FactoryTrialSupport,
} from "@/lib/factory-types";
import { dictionaries } from "@/lib/i18n";
import { mergeDictionary, type SiteContent } from "@/lib/site-content";

type CapacityCopy = (typeof dictionaries)["en"]["factoryPage"]["modules"]["capacity"];

function periodLabel(period: FactoryCapacityPeriod | undefined, c: CapacityCopy): string | undefined {
  switch (period) {
    case "day":
      return c.periodDay;
    case "month":
      return c.periodMonth;
    case "year":
      return c.periodYear;
    case "order":
      return c.periodOrder;
    default:
      return undefined;
  }
}

function orderTypeLabel(token: FactoryOrderTypeToken, c: CapacityCopy): string {
  switch (token) {
    case "regular":
      return c.orderTypeRegular;
    case "oemOdm":
      return c.orderTypeOem;
    case "sample":
      return c.orderTypeSample;
    case "trial":
      return c.orderTypeTrial;
    case "rush":
      return c.orderTypeRush;
  }
}

function trialSupportLabel(token: FactoryTrialSupport, c: CapacityCopy): string {
  switch (token) {
    case "supported":
      return c.trialSupported;
    case "notSupported":
      return c.trialNotSupported;
    case "perProject":
      return c.trialPerProject;
  }
}

function orderStatusLabel(status: FactoryOrderStatus, c: CapacityCopy): string {
  switch (status) {
    case "open":
      return c.statusOpen;
    case "tight":
      return c.statusTight;
    case "paused":
      return c.statusPaused;
    case "perProject":
      return c.statusPerProject;
  }
}

interface OrderRow {
  label: string;
  value?: string;
  wide?: boolean;
}

function CapacityCard({
  item,
  c,
  pending,
}: {
  item: FactoryProductionType;
  c: CapacityCopy;
  pending: string;
}) {
  const period = periodLabel(item.capacityPeriod, c);
  const orderRows: OrderRow[] = [
    { label: c.moqLabel, value: item.moq },
    { label: c.batchRangeLabel, value: item.batchRange },
    { label: c.maxOrderLabel, value: item.maxOrder },
    {
      label: c.trialSupportLabel,
      value: item.trialSupport ? trialSupportLabel(item.trialSupport, c) : undefined,
    },
    { label: c.trialRangeLabel, value: item.trialRange },
    { label: c.trialLeadTimeLabel, value: item.trialLeadTime },
    { label: c.sampleNoteLabel, value: item.sampleNote, wide: true },
    { label: c.leadTimeLabel, value: item.leadTime },
    { label: c.leadTimeBasisLabel, value: item.leadTimeBasis, wide: true },
    { label: c.peakSeasonLabel, value: item.peakSeasonNote, wide: true },
    { label: c.orderNoteLabel, value: item.orderNote, wide: true },
  ];
  const filledOrderRows = orderRows.filter(
    (row): row is { label: string; value: string; wide?: boolean } => Boolean(row.value),
  );
  const orderTypes = item.orderTypes ?? [];
  const hasOrderIntake = orderTypes.length > 0 || filledOrderRows.length > 0;

  return (
    <article className="factory-capacity-card">
      <header className="factory-capacity-head">
        <div className="factory-capacity-title">
          <h3>{item.name}</h3>
          {item.description && <p className="factory-capacity-desc">{item.description}</p>}
        </div>
        {item.orderStatus && (
          <div className="factory-order-status-wrap">
            <span className="factory-capacity-label">{c.statusLabel}</span>
            <span className={`factory-order-status is-${item.orderStatus}`}>
              <span className="factory-order-status-dot" aria-hidden="true" />
              {orderStatusLabel(item.orderStatus, c)}
            </span>
            {item.statusUpdatedAt && (
              <span className="factory-order-status-date">
                {c.statusUpdatedLabel} {item.statusUpdatedAt}
              </span>
            )}
          </div>
        )}
      </header>

      <div className="factory-capacity-body">
        <section className="factory-capacity-block" aria-label={c.capacityLabel}>
          <p className="factory-capacity-label">{c.capacityLabel}</p>
          {item.capacityValue ? (
            <p className="factory-capacity-metric">
              <strong>{item.capacityValue}</strong>
              {item.capacityUnit && <span className="factory-capacity-unit">{item.capacityUnit}</span>}
              {period && <span className="factory-capacity-period">{period}</span>}
            </p>
          ) : (
            <span className="factory-tag is-pending">{pending}</span>
          )}
          {item.capacityBasis && (
            <p className="factory-capacity-basis">
              <span>{c.basisLabel}</span>
              {item.capacityBasis}
            </p>
          )}
        </section>

        <section className="factory-capacity-block" aria-label={c.orderIntakeTitle}>
          <p className="factory-capacity-label">{c.orderIntakeTitle}</p>
          {hasOrderIntake ? (
            <>
              {orderTypes.length > 0 && (
                <div className="factory-order-types">
                  <span className="factory-order-types-label">{c.orderTypesLabel}</span>
                  <ul>
                    {orderTypes.map((token) => (
                      <li key={token} className="factory-tag">
                        {orderTypeLabel(token, c)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {filledOrderRows.length > 0 && (
                <dl className="factory-order-grid">
                  {filledOrderRows.map((row) => (
                    <div key={row.label} className={row.wide ? "is-wide" : undefined}>
                      <dt>{row.label}</dt>
                      <dd>{row.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </>
          ) : (
            <p className="factory-order-empty">{c.orderIntakeEmpty}</p>
          )}
        </section>
      </div>
    </article>
  );
}

const MODULE_ORDER = [
  "overview",
  "videos",
  "environment",
  "certifications",
  "reports",
  "exportStandards",
  "audits",
  "equipment",
  "process",
  "capacity",
  "rnd",
  "warehouse",
  "cooperation",
] as const;

const MODULE_IDS: Record<(typeof MODULE_ORDER)[number], string> = {
  overview: "factory-overview",
  videos: "factory-videos",
  environment: "factory-environment",
  certifications: "factory-certifications",
  reports: "factory-reports",
  exportStandards: "factory-export-standards",
  audits: "factory-audits",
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

export function FactoryPage({ content }: { content?: SiteContent } = {}) {
  const { t, lang } = useLanguage();
  const p = useMemo(() => {
    const override = content?.[lang];
    if (!override) return t.factoryPage;
    return mergeDictionary(dictionaries[lang], override).factoryPage;
  }, [content, lang, t]);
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

          <FactoryModule id={MODULE_IDS.videos} number="02" title={m.videos.title} lead={m.videos.lead}>
            {p.videos.length > 0 ? (
              <div className="factory-video-grid">
                {p.videos.map((video) => {
                  const videoMeta = [video.location, video.recordedAt].filter(Boolean).join(" · ");
                  return (
                    <figure key={video.id ?? video.title} className="factory-video-card">
                      <div className="factory-video-frame">
                        {video.embedUrl ? (
                          <iframe
                            src={video.embedUrl}
                            title={video.title}
                            loading="lazy"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                          />
                        ) : (
                          <video
                            controls
                            preload="metadata"
                            poster={video.poster?.url}
                            aria-label={video.title}
                          >
                            <source src={video.url} />
                          </video>
                        )}
                      </div>
                      <figcaption>
                        <h3>{video.title}</h3>
                        {video.description && <p>{video.description}</p>}
                        {videoMeta && <p className="factory-media-meta">{videoMeta}</p>}
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            ) : (
              <p className="factory-empty-state">{m.videos.empty}</p>
            )}
            <p className="factory-note">{m.videos.note}</p>
          </FactoryModule>

          <FactoryModule
            id={MODULE_IDS.environment}
            number="03"
            title={m.environment.title}
            lead={m.environment.lead}
          >
            {p.gallery.length > 0 ? (
              <div className="factory-media-grid">
                {p.gallery.map((photo) => {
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
            )}
            <p className="factory-note">{m.environment.note}</p>
          </FactoryModule>

          <FactoryModule
            id={MODULE_IDS.certifications}
            number="04"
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
          </FactoryModule>

          <FactoryModule id={MODULE_IDS.reports} number="05" title={m.reports.title} lead={m.reports.lead}>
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
          </FactoryModule>

          <FactoryModule
            id={MODULE_IDS.exportStandards}
            number="06"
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
          </FactoryModule>

          <FactoryModule id={MODULE_IDS.audits} number="07" title={m.audits.title} lead={m.audits.lead}>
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
          </FactoryModule>

          <FactoryModule
            id={MODULE_IDS.equipment}
            number="08"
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
                  {p.equipmentList.length > 0 ? (
                    p.equipmentList.map((item) => (
                      <tr key={item.id ?? item.name}>
                        <td>{item.name}</td>
                        <td>
                          {item.brand ?? <span className="factory-tag is-pending">{p.pending}</span>}
                        </td>
                        <td>
                          {item.model ?? <span className="factory-tag is-pending">{p.pending}</span>}
                        </td>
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
                      {m.equipment.columns.map((column) => (
                        <td key={column}>
                          <span className="factory-tag is-pending">{p.pending}</span>
                        </td>
                      ))}
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className="factory-note">{m.equipment.note}</p>
          </FactoryModule>

          <FactoryModule id={MODULE_IDS.process} number="09" title={m.process.title} lead={m.process.lead}>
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
            number="10"
            title={m.capacity.title}
            lead={m.capacity.lead}
          >
            {p.productionTypes.length > 0 ? (
              <div className="factory-capacity-list">
                {p.productionTypes.map((item) => (
                  <CapacityCard
                    key={item.id ?? item.name}
                    item={item}
                    c={m.capacity}
                    pending={p.pending}
                  />
                ))}
              </div>
            ) : (
              <p className="factory-empty-state">{m.capacity.empty}</p>
            )}
            <p className="factory-note">{m.capacity.note}</p>
          </FactoryModule>

          <FactoryModule id={MODULE_IDS.rnd} number="11" title={m.rnd.title} lead={m.rnd.lead}>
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
            number="12"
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
            number="13"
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
