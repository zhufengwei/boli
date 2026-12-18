import type { Language } from "./i18n";

/**
 * Fixed technical-support credit rendered in the site footer on every page.
 *
 * Kept outside Payload globals and outside the i18n dictionary on purpose:
 * no CMS field or dictionary override can change or remove it. Changes to
 * this file, Footer.tsx, the footer test and the check script are governed by
 * .github/CODEOWNERS and the protected main branch.
 */
export const TECH_SUPPORT_CREDIT = {
  nameZh: "诺米文化",
  nameEn: "Nomi Culture",
  url: "https://www.nomi.beer",
} as const;

export function technicalSupportLabel(lang: Language): string {
  return lang === "zh"
    ? `技术支持：${TECH_SUPPORT_CREDIT.nameZh}`
    : `Technical support: ${TECH_SUPPORT_CREDIT.nameEn}`;
}
