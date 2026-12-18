export type SectionId = "home" | "products" | "factory" | "quality" | "contact";

/**
 * On the homepage, section links are plain hashes so the browser scrolls in place.
 * On other pages they point back to the matching homepage section.
 */
export function sectionHref(section: SectionId, onHome: boolean): string {
  if (onHome) return `#${section}`;
  return section === "home" ? "/#home" : `/#${section}`;
}

export type PageNavKey =
  | "home"
  | "products"
  | "factory"
  | "oemOdm"
  | "quality"
  | "about"
  | "contact";

export const PAGE_NAV_ITEMS: { key: PageNavKey; href: string }[] = [
  { key: "home", href: "/" },
  { key: "products", href: "/products" },
  { key: "factory", href: "/factory" },
  { key: "oemOdm", href: "/oem-odm" },
  { key: "quality", href: "/quality-control" },
  { key: "about", href: "/about" },
  { key: "contact", href: "/contact" },
];

export function pageNavHref(key: PageNavKey, onHome: boolean): string {
  if (key === "home") return onHome ? "#home" : "/#home";
  return PAGE_NAV_ITEMS.find((item) => item.key === key)?.href ?? "/";
}
