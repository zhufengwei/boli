import { collectionAnchorId } from "./catalog";
import type { CmsImage, CmsProduct, ProductSeriesItem } from "./site-content";
import { absoluteSiteUrl, normalizeSiteUrl } from "./site-url";

export const NOMI_LISTING_SCHEMA_VERSION = "1.0";
export const NOMI_LISTING_CONSENT_VERSION = "NOMI-LISTING-v1";
export const NOMI_LISTING_KIND = "nomi-site-listing";

export interface NomiListingConsentSettings {
  accepted: boolean;
  ownerName?: string;
  ownerEmail?: string;
  acceptedAt?: string;
  version?: string;
}

export interface NomiListingSettings {
  enabled: boolean;
  siteUrl?: string;
  includeProducts: boolean;
  includeContact: boolean;
  consent: NomiListingConsentSettings;
}

export interface BilingualText {
  en?: string;
  zh?: string;
}

export interface NomiListingProfile {
  nameZh?: string;
  nameEn?: string;
  summary?: { en?: string; zh?: string };
  address?: { en?: string; zh?: string };
  coreProducts?: { en?: string; zh?: string };
  businessScope?: { en?: string; zh?: string };
  cooperation?: { en?: string; zh?: string };
  port?: { en?: string; zh?: string };
  logo?: CmsImage;
  contact?: { email?: string; phone?: string; whatsapp?: string };
}

export interface NomiListingSite {
  url: string;
  nameZh?: string;
  nameEn?: string;
  summary?: BilingualText;
  address?: BilingualText;
  coreProducts?: BilingualText;
  businessScope?: BilingualText;
  cooperation?: BilingualText;
  port?: BilingualText;
  logoUrl?: string;
  contact?: { email?: string; phone?: string; whatsapp?: string };
}

export interface NomiListingPageLinks {
  home: string;
  products: string;
  factory: string;
  oemOdm: string;
  quality: string;
  about: string;
  contact: string;
}

export interface NomiListingCategory {
  id: string;
  code: string;
  name: BilingualText;
  description?: BilingualText;
  url: string;
  imageUrl?: string;
}

export interface NomiListingProduct {
  id: string;
  slug: string;
  name: BilingualText;
  summary?: BilingualText;
  categoryCode: string;
  url: string;
  imageUrl?: string;
}

export interface NomiListingFeed {
  schemaVersion: typeof NOMI_LISTING_SCHEMA_VERSION;
  kind: typeof NOMI_LISTING_KIND;
  generatedAt: string;
  site: NomiListingSite;
  pages: NomiListingPageLinks;
  categories: NomiListingCategory[];
  products: NomiListingProduct[];
  consent: { version: string; acceptedAt: string };
}

export interface NomiListingBuildInput {
  settings: NomiListingSettings;
  siteUrl: string;
  profile: NomiListingProfile;
  series: { en: ProductSeriesItem[]; zh: ProductSeriesItem[] };
  products: CmsProduct[];
  generatedAt?: string;
}

type RawDoc = Record<string, unknown>;

function isRecord(value: unknown): value is RawDoc {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

export function mapNomiListingSettings(doc: unknown): NomiListingSettings {
  const root = isRecord(doc) ? doc : {};
  const consent = isRecord(root.consent) ? root.consent : {};
  return {
    enabled: root.enabled === true,
    siteUrl: cleanString(root.siteUrl),
    includeProducts: root.includeProducts !== false,
    includeContact: root.includeContact === true,
    consent: {
      accepted: consent.accepted === true,
      ownerName: cleanString(consent.ownerName),
      ownerEmail: cleanString(consent.ownerEmail),
      acceptedAt: cleanString(consent.acceptedAt),
      version: cleanString(consent.version),
    },
  };
}

/**
 * Returns why the public listing endpoint must not return data yet, or
 * undefined when listing is enabled and the owner consent record is complete.
 */
export function nomiListingBlockReason(settings: NomiListingSettings): string | undefined {
  if (!settings.enabled) return "NOMI listing is disabled.";
  if (!settings.consent.accepted) {
    return "Site owner listing consent has not been accepted.";
  }
  if (!settings.consent.ownerName) return "Site owner name is missing.";
  if (!settings.consent.ownerEmail) return "Site owner email is missing.";
  if (!settings.consent.acceptedAt) return "Consent accepted time is missing.";
  if (!settings.consent.version) return "Consent version is missing.";
  return undefined;
}

function bilingual(en?: string, zh?: string): BilingualText | undefined {
  const cleanEn = en?.trim() || undefined;
  const cleanZh = zh?.trim() || undefined;
  if (!cleanEn && !cleanZh) return undefined;
  return { ...(cleanEn ? { en: cleanEn } : {}), ...(cleanZh ? { zh: cleanZh } : {}) };
}

function cleanContact(
  contact: NomiListingProfile["contact"],
): NomiListingSite["contact"] | undefined {
  if (!contact) return undefined;
  const cleaned: NonNullable<NomiListingSite["contact"]> = {};
  const email = cleanString(contact.email);
  const phone = cleanString(contact.phone);
  const whatsapp = cleanString(contact.whatsapp);
  if (email) cleaned.email = email;
  if (phone) cleaned.phone = phone;
  if (whatsapp) cleaned.whatsapp = whatsapp;
  return Object.keys(cleaned).length > 0 ? cleaned : undefined;
}

/**
 * Builds the public NOMI site listing feed. Returns null when listing is
 * disabled or the owner consent record is incomplete.
 *
 * Only public site settings, visible product series and published products
 * belonging to visible series are included. Contact details are included only
 * when explicitly opted in. Drafts, hidden series, inquiries and users are
 * never included.
 */
export function buildNomiSiteListing(input: NomiListingBuildInput): NomiListingFeed | null {
  const { settings, profile } = input;
  if (nomiListingBlockReason(settings)) return null;

  const siteUrl = normalizeSiteUrl(input.siteUrl);
  if (!siteUrl) return null;

  const site: NomiListingSite = { url: siteUrl };
  const nameZh = cleanString(profile.nameZh);
  const nameEn = cleanString(profile.nameEn);
  if (nameZh) site.nameZh = nameZh;
  if (nameEn) site.nameEn = nameEn;

  const summary = bilingual(profile.summary?.en, profile.summary?.zh);
  if (summary) site.summary = summary;
  const address = bilingual(profile.address?.en, profile.address?.zh);
  if (address) site.address = address;
  const coreProducts = bilingual(profile.coreProducts?.en, profile.coreProducts?.zh);
  if (coreProducts) site.coreProducts = coreProducts;
  const businessScope = bilingual(profile.businessScope?.en, profile.businessScope?.zh);
  if (businessScope) site.businessScope = businessScope;
  const cooperation = bilingual(profile.cooperation?.en, profile.cooperation?.zh);
  if (cooperation) site.cooperation = cooperation;
  const port = bilingual(profile.port?.en, profile.port?.zh);
  if (port) site.port = port;

  const logoUrl = profile.logo?.public === true
    ? absoluteSiteUrl(siteUrl, profile.logo.url)
    : undefined;
  if (logoUrl) site.logoUrl = logoUrl;

  if (settings.includeContact) {
    const contact = cleanContact(profile.contact);
    if (contact) site.contact = contact;
  }

  const enSeries = input.series.en;
  const zhSeries = input.series.zh;
  const primarySeries = enSeries.length > 0 ? enSeries : zhSeries;
  const secondarySeries = enSeries.length > 0 ? zhSeries : enSeries;

  const categories: NomiListingCategory[] = [];
  const categoryCodeBySeriesDocId = new Map<string, string>();

  if (settings.includeProducts) {
    for (const series of primarySeries) {
      const counterpart = secondarySeries.find(
        (candidate) =>
          (series.docId && candidate.docId === series.docId) || candidate.id === series.id,
      );
      const [enName, zhName] =
        enSeries.length > 0
          ? [series.name, counterpart?.name]
          : [counterpart?.name, series.name];
      const name = bilingual(enName, zhName);
      if (!name) continue;

      const category: NomiListingCategory = {
        id: series.docId ?? series.id,
        code: series.code,
        name,
        url: `${siteUrl}/products#${collectionAnchorId(series.id)}`,
      };
      const description = bilingual(
        enSeries.length > 0 ? series.description : counterpart?.description,
        enSeries.length > 0 ? counterpart?.description : series.description,
      );
      if (description) category.description = description;
      const imageUrl = series.image?.public === true
        ? absoluteSiteUrl(siteUrl, series.image.url)
        : undefined;
      if (imageUrl) category.imageUrl = imageUrl;

      categories.push(category);
      if (series.docId) categoryCodeBySeriesDocId.set(series.docId, series.code);
    }
  }

  const products: NomiListingProduct[] = [];
  if (settings.includeProducts) {
    const seen = new Set<string>();
    for (const product of input.products) {
      if (!product.seriesId) continue;
      const categoryCode = categoryCodeBySeriesDocId.get(product.seriesId);
      if (!categoryCode) continue;
      if (seen.has(product.slug)) continue;
      seen.add(product.slug);

      const name = bilingual(product.name, product.nameZh);
      if (!name) continue;
      const item: NomiListingProduct = {
        id: product.id,
        slug: product.slug,
        name,
        categoryCode,
        url: `${siteUrl}/products/${encodeURIComponent(product.slug)}`,
      };
      const productSummary = bilingual(product.summary, product.summaryZh);
      if (productSummary) item.summary = productSummary;
      const imageUrl = product.heroImage?.public === true
        ? absoluteSiteUrl(siteUrl, product.heroImage.url)
        : undefined;
      if (imageUrl) item.imageUrl = imageUrl;
      products.push(item);
    }
  }

  return {
    schemaVersion: NOMI_LISTING_SCHEMA_VERSION,
    kind: NOMI_LISTING_KIND,
    generatedAt: input.generatedAt ?? new Date().toISOString(),
    site,
    pages: {
      home: `${siteUrl}/`,
      products: `${siteUrl}/products`,
      factory: `${siteUrl}/factory`,
      oemOdm: `${siteUrl}/oem-odm`,
      quality: `${siteUrl}/quality-control`,
      about: `${siteUrl}/about`,
      contact: `${siteUrl}/contact`,
    },
    categories,
    products,
    consent: {
      version: settings.consent.version!,
      acceptedAt: settings.consent.acceptedAt!,
    },
  };
}
