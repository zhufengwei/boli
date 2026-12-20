"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { CmsImage } from "@/components/CmsImage";
import { BrandMark } from "@/components/visuals/BrandMark";
import { collectionAnchorId } from "@/lib/catalog";
import { pageNavHref, sectionHref, type PageNavKey } from "@/lib/routes";

const NAV_ITEMS: { key: PageNavKey; label: PageNavKey }[] = [
  { key: "home", label: "home" },
  { key: "products", label: "products" },
  { key: "factory", label: "factory" },
  { key: "oemOdm", label: "oemOdm" },
  { key: "quality", label: "quality" },
  { key: "about", label: "about" },
  { key: "contact", label: "contact" },
];

function homeAnchor(hash: string, onHome: boolean): string {
  return onHome ? `#${hash}` : `/#${hash}`;
}

function NavChevron() {
  return (
    <svg className="nav-chevron" viewBox="0 0 12 12" width="11" height="11" aria-hidden="true" focusable="false">
      <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ProductsNavItem({
  variant,
  onHome,
  panelOpen = true,
  onNavigate,
}: {
  variant: "desktop" | "mobile";
  onHome: boolean;
  panelOpen?: boolean;
  onNavigate: () => void;
}) {
  const pathname = usePathname();
  const { t, series } = useLanguage();
  const [openState, setOpenState] = useState({ open: false, pathname });
  const open =
    openState.open &&
    openState.pathname === pathname &&
    (variant !== "mobile" || panelOpen);
  const setOpen = (next: boolean | ((current: boolean) => boolean)) => {
    setOpenState((current) => ({
      open: typeof next === "function" ? next(current.open) : next,
      pathname,
    }));
  };
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!open || variant !== "desktop") return;
    function onPointerDown(event: PointerEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, variant]);

  const handleNavigate = () => {
    setOpen(false);
    onNavigate();
  };

  if (variant === "mobile") {
    return (
      <div className={`mobile-nav-item mobile-nav-item--products${open ? " is-open" : ""}`}>
        <Link
          className="mobile-link mobile-link--trigger"
          href="/products"
          aria-expanded={open}
          aria-haspopup="true"
          aria-controls={open ? "mobile-products-menu" : undefined}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            setOpen((value) => !value);
          }}
        >
          <span>{t.nav.products}</span>
          <NavChevron />
        </Link>
        {open && (
          <div id="mobile-products-menu" className="mobile-subnav">
            <Link
              className="mobile-sublink mobile-sublink--strong"
              href="/products"
              onClick={handleNavigate}
            >
              {t.nav.allProducts}
            </Link>
            <Link
              className="mobile-sublink mobile-sublink--strong"
              href={homeAnchor("featured-products", onHome)}
              onClick={handleNavigate}
            >
              {t.nav.featuredProducts}
            </Link>
            {series.length > 0 && (
              <div className="mobile-subnav-group">
                <p className="mobile-subnav-label">{t.nav.categoriesLabel}</p>
                {series.map((item) => (
                  <Link
                    key={item.id}
                    className="mobile-sublink"
                    href={`/products#${collectionAnchorId(item.id)}`}
                    onClick={handleNavigate}
                  >
                    <span>{item.name}</span>
                    <span className="mono mobile-subnav-code">{item.code}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      className={`nav-item nav-item--products${open ? " is-open" : ""}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
    >
      <Link
        ref={triggerRef}
        className="nav-link nav-trigger"
        href="/products"
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={open ? "products-menu" : undefined}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          if (event.detail === 0) {
            setOpen((value) => !value);
          } else {
            setOpen(true);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        {t.nav.products}
        <NavChevron />
      </Link>
      {open && (
        <div id="products-menu" className="nav-dropdown">
          <div className="nav-dropdown-panel" aria-label={t.nav.productsMenuLabel}>
            <div className="nav-dropdown-group">
              <Link
                className="nav-dropdown-link nav-dropdown-link--strong"
                href="/products"
                onClick={handleNavigate}
              >
                {t.nav.allProducts}
              </Link>
              <Link
                className="nav-dropdown-link nav-dropdown-link--strong"
                href={homeAnchor("featured-products", onHome)}
                onClick={handleNavigate}
              >
                {t.nav.featuredProducts}
              </Link>
            </div>
            {series.length > 0 && (
              <div className="nav-dropdown-group nav-dropdown-group--categories">
                <p className="nav-dropdown-label">{t.nav.categoriesLabel}</p>
                <ul className="nav-dropdown-list" aria-label={t.nav.categoriesLabel}>
                  {series.map((item) => (
                    <li key={item.id}>
                      <Link
                        className="nav-dropdown-link"
                        href={`/products#${collectionAnchorId(item.id)}`}
                        onClick={handleNavigate}
                      >
                        <span>{item.name}</span>
                        <span className="mono nav-dropdown-code">{item.code}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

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
          {NAV_ITEMS.map((item) =>
            item.key === "products" ? (
              <ProductsNavItem key={item.key} variant="desktop" onHome={onHome} onNavigate={closeMenu} />
            ) : (
              <Link
                key={item.key}
                className="nav-link"
                href={pageNavHref(item.key, onHome)}
                onClick={closeMenu}
              >
                {t.nav[item.label]}
              </Link>
            ),
          )}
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
          {NAV_ITEMS.map((item) =>
            item.key === "products" ? (
              <ProductsNavItem
                key={item.key}
                variant="mobile"
                onHome={onHome}
                panelOpen={menuOpen}
                onNavigate={closeMenu}
              />
            ) : (
              <Link
                key={item.key}
                className="mobile-link"
                href={pageNavHref(item.key, onHome)}
                onClick={closeMenu}
              >
                {t.nav[item.label]}
              </Link>
            ),
          )}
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
