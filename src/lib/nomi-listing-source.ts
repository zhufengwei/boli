import { getPayload } from "payload";
import config from "@payload-config";
import {
  extractSiteAssets,
  mapCmsProduct,
  mapProductSeries,
} from "./cms-mappers";
import {
  buildNomiSiteListing,
  mapNomiListingSettings,
  nomiListingBlockReason,
  type NomiListingFeed,
  type NomiListingProfile,
} from "./nomi-listing";
import type { CmsProduct, ProductSeriesItem } from "./site-content";
import { resolveSiteUrl } from "./site-url";

type RawDoc = Record<string, unknown>;
type LocalizedCmsProduct = CmsProduct & { nameZh?: string; summaryZh?: string };

export type NomiListingLoadResult =
  | { status: "ok"; feed: NomiListingFeed }
  | { status: "disabled"; reason: string }
  | { status: "error" };

export interface LoadNomiListingOptions {
  requestOrigin?: string;
  envUrl?: string;
  generatedAt?: string;
}

function nestedString(doc: RawDoc, groupName: string, fieldName: string): string | undefined {
  const group = doc[groupName];
  if (typeof group !== "object" || group === null || Array.isArray(group)) return undefined;
  const value = (group as Record<string, unknown>)[fieldName];
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed || undefined;
}

/**
 * NOMI receives only facts explicitly entered in the CMS.
 * Site dictionaries are presentation fallbacks and must never become company facts.
 */
function buildProfile(settingsEnRaw: RawDoc, settingsZhRaw: RawDoc): NomiListingProfile {
  const profile: NomiListingProfile = {
    nameZh: nestedString(settingsZhRaw, "company", "companyNameZh") ??
      nestedString(settingsEnRaw, "company", "companyNameZh"),
    nameEn: nestedString(settingsEnRaw, "company", "companyNameEn") ??
      nestedString(settingsZhRaw, "company", "companyNameEn"),
    summary: {
      en: nestedString(settingsEnRaw, "brand", "siteDescription"),
      zh: nestedString(settingsZhRaw, "brand", "siteDescription"),
    },
    address: {
      en: nestedString(settingsEnRaw, "company", "companyAddress"),
      zh: nestedString(settingsZhRaw, "company", "companyAddress"),
    },
    coreProducts: {
      en: nestedString(settingsEnRaw, "company", "coreProducts"),
      zh: nestedString(settingsZhRaw, "company", "coreProducts"),
    },
    businessScope: {
      en: nestedString(settingsEnRaw, "company", "businessScope"),
      zh: nestedString(settingsZhRaw, "company", "businessScope"),
    },
    cooperation: {
      en: nestedString(settingsEnRaw, "company", "cooperation"),
      zh: nestedString(settingsZhRaw, "company", "cooperation"),
    },
    port: {
      en: nestedString(settingsEnRaw, "company", "portName"),
      zh: nestedString(settingsZhRaw, "company", "portName"),
    },
    logo: extractSiteAssets(settingsEnRaw, {}).logo,
    contact: {
      email: nestedString(settingsEnRaw, "company", "salesEmail"),
      phone: nestedString(settingsEnRaw, "company", "phone"),
      whatsapp: nestedString(settingsEnRaw, "company", "whatsapp"),
    },
  };
  return profile;
}

function mergeLocalizedProducts(
  englishDocs: RawDoc[],
  chineseDocs: RawDoc[],
): LocalizedCmsProduct[] {
  const chineseById = new Map<string, CmsProduct>();
  for (const doc of chineseDocs) {
    const product = mapCmsProduct(doc);
    if (product) chineseById.set(product.id, product);
  }

  return englishDocs.flatMap((doc) => {
    const english = mapCmsProduct(doc);
    if (!english) return [];
    const chinese = chineseById.get(english.id);
    return [{
      ...english,
      ...(chinese?.name ? { nameZh: chinese.name } : {}),
      ...(chinese?.summary ? { summaryZh: chinese.summary } : {}),
    }];
  });
}

/**
 * Loads the public NOMI site listing feed from Payload.
 * No company facts or catalog records are read until listing authorization passes.
 */
export async function loadNomiSiteListing(
  options: LoadNomiListingOptions = {},
): Promise<NomiListingLoadResult> {
  let payload: Awaited<ReturnType<typeof getPayload>>;
  try {
    payload = await getPayload({ config });
  } catch (error) {
    console.warn("Unable to initialize Payload for NOMI listing.", error);
    return { status: "error" };
  }

  let settingsDoc: unknown;
  try {
    settingsDoc = await payload.findGlobal({ slug: "nomi-listing", depth: 0 });
  } catch (error) {
    console.warn("Unable to load NOMI listing settings; treating listing as disabled.", error);
    return { status: "disabled", reason: "NOMI listing settings are unavailable." };
  }

  const settings = mapNomiListingSettings(settingsDoc);
  const blockReason = nomiListingBlockReason(settings);
  if (blockReason) return { status: "disabled", reason: blockReason };

  const siteUrl = resolveSiteUrl({
    configured: settings.siteUrl,
    envUrl: options.envUrl ?? process.env.NEXT_PUBLIC_SERVER_URL,
    requestOrigin: options.requestOrigin,
  });
  if (!siteUrl) {
    console.warn("NOMI listing is enabled but no public site URL could be resolved.");
    return { status: "error" };
  }

  try {
    const includeCatalog = settings.includeProducts;
    const emptyResult = Promise.resolve({ docs: [] as RawDoc[] });

    const [
      settingsEnRaw,
      settingsZhRaw,
      seriesEnResult,
      seriesZhResult,
      productsEnResult,
      productsZhResult,
    ] = await Promise.all([
      payload.findGlobal({
        slug: "site-settings",
        locale: "en",
        fallbackLocale: false,
        depth: 1,
      }),
      payload.findGlobal({
        slug: "site-settings",
        locale: "zh",
        fallbackLocale: false,
        depth: 1,
      }),
      includeCatalog
        ? payload.find({
            collection: "product-series",
            locale: "en",
            fallbackLocale: false,
            depth: 1,
            sort: "sortOrder",
            pagination: false,
            where: { visible: { equals: true } },
          })
        : emptyResult,
      includeCatalog
        ? payload.find({
            collection: "product-series",
            locale: "zh",
            fallbackLocale: false,
            depth: 1,
            sort: "sortOrder",
            pagination: false,
            where: { visible: { equals: true } },
          })
        : emptyResult,
      includeCatalog
        ? payload.find({
            collection: "products",
            locale: "en",
            fallbackLocale: false,
            depth: 1,
            pagination: false,
            sort: "name",
            where: { published: { equals: true } },
          })
        : emptyResult,
      includeCatalog
        ? payload.find({
            collection: "products",
            locale: "zh",
            fallbackLocale: false,
            depth: 1,
            pagination: false,
            sort: "name",
            where: { published: { equals: true } },
          })
        : emptyResult,
    ]);

    const settingsEn = settingsEnRaw as unknown as RawDoc;
    const settingsZh = settingsZhRaw as unknown as RawDoc;
    const profile = buildProfile(settingsEn, settingsZh);

    const series: { en: ProductSeriesItem[]; zh: ProductSeriesItem[] } = {
      en: mapProductSeries(seriesEnResult.docs as unknown as RawDoc[], "en", false),
      zh: mapProductSeries(seriesZhResult.docs as unknown as RawDoc[], "zh", false),
    };

    const products = mergeLocalizedProducts(
      productsEnResult.docs as unknown as RawDoc[],
      productsZhResult.docs as unknown as RawDoc[],
    );

    const feed = buildNomiSiteListing({
      settings,
      siteUrl,
      profile,
      series,
      products,
      ...(options.generatedAt ? { generatedAt: options.generatedAt } : {}),
    });
    if (!feed) {
      return {
        status: "disabled",
        reason: "NOMI listing could not be authorized.",
      };
    }
    return { status: "ok", feed };
  } catch (error) {
    console.warn("Unable to build NOMI site listing.", error);
    return { status: "error" };
  }
}
