"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

export default function NotFound() {
  const { t } = useLanguage();
  const copy = t.pages.notFound;

  return (
    <div className="not-found-section">
      <div className="container">
        <p className="kicker">{copy.kicker}</p>
        <h1 className="display section-title">{copy.title}</h1>
        <p className="section-lead">{copy.body}</p>
        <p className="model-actions">
          <Link className="button button-primary" href="/">
            {copy.cta}
          </Link>
        </p>
      </div>
    </div>
  );
}
