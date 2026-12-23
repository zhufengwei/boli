import { getPayload } from "payload";
import config from "@payload-config";
import {
  extractSiteAssets,
  mapCmsProduct,
  mapProductSeries,
  mapSiteSettings,
} from "./cms-mappers";
import { dictionaries } from "./i18n";
import {
  buildNomiSiteListing,
  mapNomiListingSettings,
  nomiListingBlockReason,
  type NomiListingFeed,
  type NomiListingProfile,
} from "./nomi-listing";
import { mergeDictionary, type CmsProduct, type ProductSeriesItem } from "./site-content";
import { resolveSiteUrl } from "./site-url";

type RawDoc = Record<string, unknown>;

export type NomiListingLoadResult =
  | { status: "ok"; feed: NomiListingFeed }
  | { status: "disabled"; reason: string }
  | { status: "error" };

export interface LoadNomiListingOptions {
  requestOrigin?: string;
  envUrl?: string;
  generatedAt?: string;
}

function buildProfile(settingsEnRaw: RawDoc, settingsZhRaw: RawDoc): NomiListingProfile {
  const dictionaryEn = mergeDictionary(
    dictionaries.en,
    mapSiteSettings(settingsEnRaw, "en"),
  );
  const dictionaryZh = mergeDictionary(
    dictionaries.zh,
    mapSiteSettings(settingsZhRaw, "zh"),
  );

  const factsEn = dictionaryEn.profile.facts;
  const factsZh = dictionaryZh.profile.facts;

  return {
    nameZh: factsEn[0]?.value,
    nameEn: factsEn[1]?.value,
    summary: {
      en: dictionaryEn.meta.description,
      zh: dictionaryZh.meta.description,
    },
    address: {
      en: dictionaryEn.contact.address,
      zh: dictionaryZh.contact.address,
    },
    coreProducts: {
      en: factsEn[3]?.value,
      zh: factsZh[3]?.value,
    },
    businessScope: {
      en: factsEn[4]?.value,
      zh: factsZh[4]?.value,
    },
    cooperation: {
      en: factsEn[5]?.value,
      zh: factsZh[5]?.value,
    },
    port: {
      en: dictionaryEn.contact.portValue,
      zh: dictionaryZh.contact.portValue,
    },
    logo: extractSiteAssets(settingsEnRaw, {}).logo,
    contact: {
      email: dictionaryEn.contact.email,
      phone: dictionaryEn.contact.phone,
      whatsapp: dictionaryEn.contact.whatsapp,
    },
  };
}

/**
 * Loads the public NOMI site listing feed from Payload.
 *
 * The public endpoint must return no data unless listing is enabled and the
 * owner consent record is complete. Only public site settings, visible
 * product series and published products are read after authorization passes.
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

    const [settingsEnRaw, settingsZhRaw, seriesEn, seriesZh, productsResult] = await Promise.all([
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
    ]);

    const settingsEn = settingsEnRaw as unknown as RawDoc;
    const settingsZh = settingsZhRaw as unknown as RawDoc;
    const profile = buildProfile(settingsEn, settingsZh);

    const series: { en: ProductSeriesItem[]; zh: ProductSeriesItem[] } = {
      en: mapProductSeries(seriesEn.docs as unknown as RawDoc[], "en"),
      zh: mapProductSeries(seriesZh.docs as unknown as RawDoc[], "zh"),
    };

    const products = (productsResult.docs as unknown as RawDoc[])
      .map(mapCmsProduct)
      .filter((product): product is CmsProduct => Boolean(product));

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
