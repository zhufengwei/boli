"use client";

import { InquiryForm } from "@/components/InquiryForm";
import { useLanguage } from "@/components/LanguageProvider";

interface ContactSectionProps {
  initialProduct?: string;
  sourcePage?: string;
  asPage?: boolean;
}

export function ContactSection({
  initialProduct = "",
  sourcePage = "homepage",
  asPage = false,
}: ContactSectionProps) {
  const { t } = useLanguage();
  const Heading = asPage ? "h1" : "h2";
  const phoneDisplay = [t.contact.phone, t.contact.whatsapp].filter(Boolean).join(" / ");

  return (
    <section id="contact" className="section contact-section" aria-labelledby="contact-title">
      <div className="container contact-grid">
        <div className="contact-info">
          <p className="kicker">{t.contact.kicker}</p>
          <Heading id="contact-title" className="display section-title">
            {t.contact.title}
          </Heading>
          <p className="section-lead">{t.contact.lead}</p>

          <dl className="contact-list">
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
          <p className="contact-name-note">{t.contact.nameNote}</p>
        </div>

        <div className="contact-form-panel">
          <h3 className="display form-title">{t.contact.formTitle}</h3>
          <InquiryForm initialProduct={initialProduct} sourcePage={sourcePage} />
        </div>
      </div>
    </section>
  );
}
