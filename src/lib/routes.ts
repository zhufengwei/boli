export type SectionId = "home" | "products" | "factory" | "quality" | "contact";

/**
 * On the homepage, section links are plain hashes so the browser scrolls in place.
 * On other pages they point back to the matching homepage section.
 */
export function sectionHref(section: SectionId, onHome: boolean): string {
  if (onHome) return `#${section}`;
  return section === "home" ? "/#home" : `/#${section}`;
}
