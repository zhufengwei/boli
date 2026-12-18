import { dictionaries, type Dictionary, type Language } from "./i18n";
import { CATALOG_COLLECTIONS } from "./catalog";

export type DeepPartial<T> = T extends (infer U)[]
  ? U[]
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T;

export type DictionaryOverride = DeepPartial<Dictionary>;

export interface CmsImage {
  url: string;
  alt?: string;
  width?: number;
  height?: number;
  /** True only when the corresponding media asset is explicitly public. */
  public?: boolean;
}

export interface CmsProductGalleryItem {
  image: CmsImage;
  alt?: string;
}

export interface CmsProductStyle {
  name: string;
  code?: string;
  description?: string;
  image?: CmsImage;
}

export interface CmsProduct {
  id: string;
  name: string;
  /** Explicit Chinese translation used by the NOMI export; never filled from UI defaults. */
  nameZh?: string;
  slug: string;
  featured: boolean;
  summaryZh?: string;
  summary?: string;
  seriesName?: string;
  seriesId?: string;
  heroImage?: CmsImage;
  gallery: CmsProductGalleryItem[];
  styles: CmsProductStyle[];
  material?: string;
  capacity?: string;
  dimensions?: string;
  weight?: string;
  customization?: string;
  moq?: string;
}

export interface HeroSlide {
  id: string;
  image: CmsImage;
  alt?: string;
  caption?: string;
}

export interface ProductSeriesItem {
  id: string;
  docId?: string;
  code: string;
  name: string;
  description?: string;
  imageAlt?: string;
  image?: CmsImage;
}

export type SiteSeries = Record<Language, ProductSeriesItem[]>;

export const EMPTY_SITE_SERIES: SiteSeries = { en: [], zh: [] };

export function seriesIdFromCode(code: string): string {
  return code
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function defaultSeriesForLanguage(lang: Language): ProductSeriesItem[] {
  const { collections } = dictionaries[lang].catalog;
  return CATALOG_COLLECTIONS.map((collection) => {
    const copy = collections[collection.id];
    return {
      id: collection.id,
      code: collection.prefix,
      name: copy.name,
      description: copy.description,
      imageAlt: copy.imageAlt,
    };
  });
}

export const DEFAULT_SITE_SERIES: SiteSeries = {
  en: defaultSeriesForLanguage("en"),
  zh: defaultSeriesForLanguage("zh"),
};

export interface SiteAssets {
  logo?: CmsImage;
  hero?: CmsImage;
  heroSlides?: HeroSlide[];
  factory?: CmsImage;
  route?: CmsImage;
}

export interface SiteContent {
  en: DictionaryOverride;
  zh: DictionaryOverride;
}

export interface SiteData {
  content: SiteContent;
  assets: SiteAssets;
  series: SiteSeries;
}

export const EMPTY_SITE_CONTENT: SiteContent = { en: {}, zh: {} };
export const EMPTY_SITE_ASSETS: SiteAssets = {};
export const EMPTY_SITE_DATA: SiteData = {
  content: EMPTY_SITE_CONTENT,
  assets: EMPTY_SITE_ASSETS,
  series: EMPTY_SITE_SERIES,
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeValue(base: unknown, override: unknown): unknown {
  if (override === undefined || override === null) {
    return base;
  }

  if (typeof override === "string") {
    return override.trim() ? override : base;
  }

  if (Array.isArray(override)) {
    return override.length > 0 ? override : base;
  }

  if (isPlainObject(override)) {
    const result: Record<string, unknown> = isPlainObject(base) ? { ...base } : {};
    for (const [key, value] of Object.entries(override)) {
      if (value === undefined || value === null) continue;
      result[key] = mergeValue(result[key], value);
    }
    return result;
  }

  return override;
}

export function mergeDictionary(base: Dictionary, override?: DictionaryOverride): Dictionary {
  if (!override) return base;
  return mergeValue(base, override) as Dictionary;
}

export function mergeOverrides(
  base: DictionaryOverride,
  override?: DictionaryOverride,
): DictionaryOverride {
  if (!override) return base;
  return mergeValue(base, override) as DictionaryOverride;
}

export function contentForLanguage(content: SiteContent, lang: Language): DictionaryOverride {
  return content[lang] ?? {};
}
