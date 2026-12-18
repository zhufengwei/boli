import type { Dictionary, Language } from "./i18n";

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
}

export type CollectionId = "sc" | "dc" | "st" | "wk";

export interface SiteAssets {
  logo?: CmsImage;
  hero?: CmsImage;
  collections?: Partial<Record<CollectionId, CmsImage>>;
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
}

export const EMPTY_SITE_CONTENT: SiteContent = { en: {}, zh: {} };
export const EMPTY_SITE_ASSETS: SiteAssets = {};
export const EMPTY_SITE_DATA: SiteData = { content: EMPTY_SITE_CONTENT, assets: EMPTY_SITE_ASSETS };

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
