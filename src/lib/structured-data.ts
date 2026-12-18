import type { Dictionary } from "./i18n";
import type { SiteAssets } from "./site-content";
import { absoluteSiteUrl, normalizeSiteUrl } from "./site-url";

export interface OrganizationJsonLd {
  "@context": "https://schema.org";
  "@type": "Organization";
  name: string;
  alternateName?: string;
  url: string;
  description?: string;
  logo?: string;
  address?: { "@type": "PostalAddress"; streetAddress: string };
  contactPoint?: {
    "@type": "ContactPoint";
    contactType: "sales";
    email?: string;
    telephone?: string;
    availableLanguage?: string[];
  };
  knowsAbout?: string;
}

export interface OrganizationJsonLdInput {
  t: Dictionary;
  assets: SiteAssets;
  siteUrl: string;
}

export function buildOrganizationJsonLd({
  t,
  assets,
  siteUrl,
}: OrganizationJsonLdInput): OrganizationJsonLd | null {
  const normalized = normalizeSiteUrl(siteUrl);
  if (!normalized) return null;

  const name =
    t.profile.facts[1]?.value?.trim() ||
    t.footer.companyNameEn?.trim() ||
    t.brand.wordmark?.trim();
  if (!name) return null;

  const data: OrganizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name,
    url: normalized,
  };

  const alternateName = t.profile.facts[0]?.value?.trim() || t.footer.companyNameZh?.trim();
  if (alternateName && alternateName !== name) data.alternateName = alternateName;

  const description = t.meta.description?.trim();
  if (description) data.description = description;

  const logo = assets.logo?.public === true
    ? absoluteSiteUrl(normalized, assets.logo.url)
    : undefined;
  if (logo) data.logo = logo;

  const address = t.contact.address?.trim();
  if (address) {
    data.address = { "@type": "PostalAddress", streetAddress: address };
  }

  const email = t.contact.email?.trim();
  const telephone = t.contact.phone?.trim() || t.contact.whatsapp?.trim();
  if (email || telephone) {
    data.contactPoint = {
      "@type": "ContactPoint",
      contactType: "sales",
      ...(email ? { email } : {}),
      ...(telephone ? { telephone } : {}),
      availableLanguage: ["English", "Chinese"],
    };
  }

  const knowsAbout = t.profile.facts[3]?.value?.trim();
  if (knowsAbout) data.knowsAbout = knowsAbout;

  return data;
}

/**
 * Serializes JSON-LD safely for inline `<script>` embedding by escaping
 * characters that could terminate the script element or break JS parsing.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
