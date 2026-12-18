"use client";

import { useLanguage } from "@/components/LanguageProvider";

export function CompanyProfile({ asPage = false }: { asPage?: boolean }) {
  const { t } = useLanguage();
  const Heading = asPage ? "h1" : "h2";

  return (
    <section id="profile" className="section profile-section" aria-labelledby="profile-title">
      <div className="container">
        <div className="section-head">
          <p className="kicker">{t.profile.kicker}</p>
          <Heading id="profile-title" className="display section-title">
            {t.profile.title}
          </Heading>
        </div>

        <div className="profile-grid">
          <div className="profile-copy">
            <p className="lead">{t.profile.lead}</p>
            <p className="body-text">{t.profile.body}</p>
            <p className="inline-note">{t.profile.portNote}</p>
          </div>

          <div className="facts-panel">
            <h3 className="panel-label">{t.profile.factsTitle}</h3>
            <dl className="facts-list">
              {t.profile.facts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
            <p className="panel-note">{t.profile.nameNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
