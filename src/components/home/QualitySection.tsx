"use client";

import { useLanguage } from "@/components/LanguageProvider";

export function QualitySection({ asPage = false }: { asPage?: boolean }) {
  const { t } = useLanguage();
  const Heading = asPage ? "h1" : "h2";

  return (
    <section id="quality" className="section quality-section" aria-labelledby="quality-title">
      <div className="container">
        <div className="quality-grid">
          <div className="quality-intro">
            <p className="kicker">{t.quality.kicker}</p>
            <Heading id="quality-title" className="display section-title">
              {t.quality.title}
            </Heading>
            <p className="section-lead">{t.quality.lead}</p>

            <aside className="compliance-notice" aria-labelledby="compliance-title">
              <p className="notice-tag">{t.quality.noticeTag}</p>
              <h3 id="compliance-title" className="display notice-title">
                {t.quality.noticeTitle}
              </h3>
              <p>{t.quality.noticeBody}</p>
              <p className="notice-footnote">{t.quality.note}</p>
            </aside>
          </div>

          <div className="quality-checkpoints">
            <h3 className="panel-label">{t.quality.checkpointsTitle}</h3>
            <ul>
              {t.quality.checkpoints.map((checkpoint) => (
                <li key={checkpoint.title}>
                  <span className="checkpoint-dot" aria-hidden="true" />
                  <div>
                    <h4>{checkpoint.title}</h4>
                    <p>{checkpoint.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
