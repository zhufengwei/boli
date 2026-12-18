"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { CmsImage } from "@/components/CmsImage";
import { BrandMark } from "@/components/visuals/BrandMark";
import { sectionHref, type SectionId } from "@/lib/routes";

const NAV_ITEMS: { key: SectionId; label: "home" | "products" | "factory" | "quality" | "contact" }[] = [
  { key: "home", label: "home" },
  { key: "products", label: "products" },
  { key: "factory", label: "factory" },
  { key: "quality", label: "quality" },
  { key: "contact", label: "contact" },
];

export function Header() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const { lang, setLang, t, assets } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <a className="skip-link" href="#main-content">
        {t.common.skip}
      </a>
      <div className="header-inner">
        <Link className="brand" href="/" aria-label={t.brand.homeAria} onClick={closeMenu}>
          {assets.logo ? (
            <CmsImage className="brand-logo" image={assets.logo} alt={t.brand.wordmark} priority />
          ) : (
            <BrandMark />
          )}
          <span className="brand-text">
            <span className="brand-name" lang={lang === "zh" ? "zh-CN" : "en"}>
              {t.brand.wordmark}
            </span>
            <span className="brand-sub">{t.brand.subline}</span>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label={t.nav.primaryLabel}>
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.key}
              className="nav-link"
              href={sectionHref(item.key, onHome)}
              onClick={closeMenu}
            >
              {t.nav[item.label]}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <div className="lang-switch" role="group" aria-label={t.common.languageLabel}>
            <button
              type="button"
              className={`lang-option${lang === "en" ? " is-active" : ""}`}
              aria-pressed={lang === "en"}
              onClick={() => setLang("en")}
              lang="en"
            >
              {t.common.langEn}
            </button>
            <button
              type="button"
              className={`lang-option${lang === "zh" ? " is-active" : ""}`}
              aria-pressed={lang === "zh"}
              onClick={() => setLang("zh")}
              lang="zh-CN"
            >
              {t.common.langZh}
            </button>
          </div>

          <Link
            className="button button-light button-small header-cta"
            href={sectionHref("contact", onHome)}
            onClick={closeMenu}
          >
            {t.nav.cta}
          </Link>

          <button
            type="button"
            className={`menu-toggle${menuOpen ? " is-open" : ""}`}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="menu-line" />
            <span className="menu-line" />
            <span className="menu-line" />
          </button>
        </div>
      </div>

      <div id="mobile-navigation" className="mobile-panel" hidden={!menuOpen}>
        <nav className="mobile-nav" aria-label={t.nav.mobileLabel}>
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.key}
              className="mobile-link"
              href={sectionHref(item.key, onHome)}
              onClick={closeMenu}
            >
              {t.nav[item.label]}
            </Link>
          ))}
        </nav>
        <Link
          className="button button-light mobile-cta"
          href={sectionHref("contact", onHome)}
          onClick={closeMenu}
        >
          {t.nav.cta}
        </Link>
      </div>
    </header>
  );
}
