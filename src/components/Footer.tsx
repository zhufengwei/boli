"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { CmsImage } from "@/components/CmsImage";
import { BrandMark } from "@/components/visuals/BrandMark";
import { TECH_SUPPORT_CREDIT, technicalSupportLabel } from "@/lib/credit";
import { pageNavHref, type PageNavKey } from "@/lib/routes";

const EXPLORE_LINKS: { key: PageNavKey; label: PageNavKey }[] = [
  { key: "home", label: "home" },
  { key: "products", label: "products" },
  { key: "factory", label: "factory" },
  { key: "oemOdm", label: "oemOdm" },
  { key: "quality", label: "quality" },
  { key: "about", label: "about" },
  { key: "contact", label: "contact" },
];

const COMPANY_LINKS = [
  { href: "/about", key: "about" },
  { href: "/factory", key: "manufacturing" },
  { href: "/oem-odm", key: "oemOdm" },
  { href: "/quality-control", key: "quality" },
  { href: "/products", key: "directory" },
  { href: "/contact", key: "contact" },
] as const;

export function Footer() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const { t, assets, lang } = useLanguage();

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand-block">
          <div className="footer-brand">
            {assets.logo ? (
              <CmsImage className="brand-logo footer-logo" image={assets.logo} alt={t.brand.wordmark} />
            ) : (
              <BrandMark />
            )}
            <span>{t.brand.wordmark}</span>
          </div>
          <p className="footer-tagline">{t.footer.tagline}</p>
          <p className="footer-company">
            {t.footer.companyNameZh}
            <br />
            {t.footer.companyNameEn}
          </p>
        </div>

        <div className="footer-col">
          <h2 className="footer-heading">{t.footer.exploreTitle}</h2>
          <ul>
            {EXPLORE_LINKS.map((item) => (
              <li key={item.key}>
                <Link href={pageNavHref(item.key, onHome)}>{t.nav[item.label]}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h2 className="footer-heading">{t.footer.companyLinksTitle}</h2>
          <ul>
            {COMPANY_LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{t.footer.pages[item.key]}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="footer-notes">
        <p>{t.footer.visualNote}</p>
        <p>{t.footer.complianceNote}</p>
      </div>

      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} {t.footer.companyNameZh}. {t.footer.rights}
        </span>
        <span className="footer-bottom-meta">
          <Link href="/">{t.nav.home}</Link>
          <a
            className="footer-credit"
            data-testid="technical-support-credit"
            href={TECH_SUPPORT_CREDIT.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {technicalSupportLabel(lang)}
          </a>
        </span>
      </div>
    </footer>
  );
}
