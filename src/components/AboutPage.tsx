"use client";

import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { CmsImage } from "@/components/CmsImage";
import { useLanguage } from "@/components/LanguageProvider";
import type { AboutPageKey } from "@/lib/about-types";
import type { FactoryFileAsset, FactoryImageAsset } from "@/lib/factory-types";
import { dictionaries } from "@/lib/i18n";
import { mergeDictionary, type SiteContent } from "@/lib/site-content";

const MODULE_ORDER = [
  "overview",
  "business",
  "strengths",
  "history",
  "culture",
  "certifications",
  "markets",
  "explore",
  "contact",
] as const;

const MODULE_IDS: Record<(typeof MODULE_ORDER)[number], string> = {
  overview: "about-overview",
  business: "about-business",
  strengths: "about-strengths",
  history: "about-history",
  culture: "about-culture",
  certifications: "about-certifications",
  markets: "about-markets",
  explore: "about-explore",
  contact: "about-contact",
};

const PAGE_HREFS: Record<AboutPageKey, string> = {
  factory: "/factory",
  oemOdm: "/oem-odm",
  quality: "/quality-control",
  products: "/products",
};

function CardLink({ href, children }: { href: string; children: ReactNode }) {
  if (/^https?:\/\//i.test(href)) {
    return (
      <a className="about-card-link" href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link className="about-card-link" href={href}>
      {children}
    </Link>
  );
}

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

function AboutModule({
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

export function AboutPage({ content }: { content?: SiteContent } = {}) {
  const { t, lang } = useLanguage();
  const p = useMemo(() => {
    const override = content?.[lang];
    if (!override) return t.aboutPage;
    return mergeDictionary(dictionaries[lang], override).aboutPage;
  }, [content, lang, t]);
  const m = p.modules;
  const phoneDisplay = [t.contact.phone, t.contact.whatsapp].filter(Boolean).join(" / ");

  return (
    <div className="factory-page about-page">
      <section className="factory-hero" aria-labelledby="about-page-title">
        <div className="container">
          <div className="factory-hero-grid">
            <div>
              <p className="kicker kicker-light">{p.kicker}</p>
              <h1 id="about-page-title" className="display factory-hero-title">
                {p.title}
              </h1>
              <p className="factory-hero-lead">{p.lead}</p>
            </div>

            <aside className="factory-glance" aria-labelledby="about-glance-title">
              <h2 id="about-glance-title" className="factory-glance-title">
                {p.heroTitle}
              </h2>
              <dl className="factory-glance-facts">
                {p.heroFacts.map((fact, index) => (
                  <div key={`${fact.label}-${index}`}>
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
          <AboutModule
            id={MODULE_IDS.overview}
            number="01"
            title={m.overview.title}
            lead={m.overview.lead}
          >
            <div className="about-overview">
              {p.overviewParagraphs.map((paragraph, index) => (
                <p key={paragraph.id ?? index} className="factory-copy about-paragraph">
                  {paragraph.text}
                </p>
              ))}
              <dl className="factory-facts about-facts">
                {p.overviewFacts.map((fact, index) => (
                  <div key={`${fact.label}-${index}`}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
              {p.nameNote && <p className="about-name-note">{p.nameNote}</p>}
            </div>
            <p className="factory-note">{m.overview.note}</p>
          </AboutModule>

          <AboutModule
            id={MODULE_IDS.business}
            number="02"
            title={m.business.title}
            lead={m.business.lead}
          >
            <div className="about-card-grid">
              {p.businessItems.map((item) => (
                <article key={item.id ?? item.title} className="factory-info-card about-business-card">
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                  {item.linkHref && item.linkLabel && (
                    <CardLink href={item.linkHref}>{item.linkLabel}</CardLink>
                  )}
                </article>
              ))}
            </div>
            <p className="factory-note">{m.business.note}</p>
          </AboutModule>

          <AboutModule
            id={MODULE_IDS.strengths}
            number="03"
            title={m.strengths.title}
            lead={m.strengths.lead}
          >
            <div className="about-strengths-grid">
              {p.strengthItems.map((item) => (
                <article key={item.title} className="factory-info-card">
                  <div className="factory-info-card-head">
                    <h3>{item.title}</h3>
                    {item.status && <StatusTag status={item.status} pendingLabel={p.pending} />}
                  </div>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
            <p className="factory-note">{m.strengths.note}</p>
          </AboutModule>

          <AboutModule
            id={MODULE_IDS.history}
            number="04"
            title={m.history.title}
            lead={m.history.lead}
          >
            {p.milestones.length > 0 ? (
              <ol className="about-timeline">
                {p.milestones.map((item, index) => (
                  <li key={item.id ?? `${item.title}-${index}`} className="about-timeline-item">
                    <span className="mono about-timeline-period">{item.period ?? p.pending}</span>
                    <div>
                      <div className="about-timeline-head">
                        <h3>{item.title}</h3>
                        {item.status && <StatusTag status={item.status} pendingLabel={p.pending} />}
                      </div>
                      <p>{item.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="factory-empty-state">{m.history.empty}</p>
            )}
            <p className="factory-note">{m.history.note}</p>
          </AboutModule>

          <AboutModule
            id={MODULE_IDS.culture}
            number="05"
            title={m.culture.title}
            lead={m.culture.lead}
          >
            {p.cultureItems.length > 0 ? (
              <div className="about-card-grid">
                {p.cultureItems.map((item) => (
                  <article key={item.id ?? item.title} className="factory-info-card">
                    {item.label && <span className="factory-tag about-culture-label">{item.label}</span>}
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="factory-empty-state">{m.culture.empty}</p>
            )}
            <p className="factory-note">{m.culture.note}</p>
          </AboutModule>

          <AboutModule
            id={MODULE_IDS.certifications}
            number="06"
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
            <div className="factory-actions">
              <Link className="button button-primary" href="/quality-control">
                {m.certifications.ctaLabel}
              </Link>
            </div>
          </AboutModule>

          <AboutModule
            id={MODULE_IDS.markets}
            number="07"
            title={m.markets.title}
            lead={m.markets.lead}
          >
            <div className="about-card-grid">
              {p.markets.map((market) => (
                <article key={market.id ?? market.name} className="factory-info-card">
                  <h3>{market.name}</h3>
                  <p>{market.detail}</p>
                </article>
              ))}
            </div>
            {p.portNote && <p className="about-port-note">{p.portNote}</p>}
            <p className="factory-note">{m.markets.note}</p>
          </AboutModule>

          <AboutModule
            id={MODULE_IDS.explore}
            number="08"
            title={m.explore.title}
            lead={m.explore.lead}
          >
            <div className="about-explore-grid">
              {p.exploreItems.map((item) => (
                <article key={item.id ?? item.pageKey} className="factory-info-card about-explore-card">
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                  <CardLink href={PAGE_HREFS[item.pageKey]}>
                    {item.linkLabel ?? m.explore.ctaLabel}
                  </CardLink>
                </article>
              ))}
            </div>
            <p className="factory-note">{m.explore.note}</p>
          </AboutModule>

          <AboutModule
            id={MODULE_IDS.contact}
            number="09"
            title={m.contact.title}
            lead={m.contact.lead}
          >
            <dl className="contact-list about-contact-list">
              <div>
                <dt>{t.contact.addressLabel}</dt>
                <dd>{t.contact.address}</dd>
              </div>
              <div>
                <dt>{t.contact.portLabel}</dt>
                <dd>{t.contact.portValue}</dd>
              </div>
              <div>
                <dt>{t.contact.emailLabel}</dt>
                {t.contact.email ? (
                  <dd>
                    <a href={`mailto:${t.contact.email}`}>{t.contact.email}</a>
                  </dd>
                ) : (
                  <dd className="pending">{t.contact.emailPending}</dd>
                )}
              </div>
              <div>
                <dt>{t.contact.phoneLabel}</dt>
                {phoneDisplay ? (
                  <dd>
                    {t.contact.phone ? (
                      <a href={`tel:${t.contact.phone.replace(/[^\d+]/g, "")}`}>{t.contact.phone}</a>
                    ) : null}
                    {t.contact.phone && t.contact.whatsapp ? " / " : null}
                    {t.contact.whatsapp ? <span>{t.contact.whatsapp}</span> : null}
                  </dd>
                ) : (
                  <dd className="pending">{t.contact.phonePending}</dd>
                )}
              </div>
            </dl>
            {p.nameNote && <p className="contact-name-note">{p.nameNote}</p>}
            <div className="factory-actions">
              <Link className="button button-primary" href="/contact">
                {m.contact.ctaLabel}
              </Link>
              <Link className="button button-outline" href="/oem-odm">
                {m.contact.oemCtaLabel}
              </Link>
            </div>
            <p className="factory-note">{m.contact.note}</p>
          </AboutModule>
        </div>
      </div>
    </div>
  );
}
