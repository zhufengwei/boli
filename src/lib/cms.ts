import { cache } from "react";
import { getPayload } from "payload";
import config from "@payload-config";
import {
  extractSiteAssets,
  mapCmsProduct,
  mapHomepage,
  mapModelImage,
  mapProductSeries,
  mapSiteSettings,
  mergeSeriesFallback,
} from "./cms-mappers";
import {
  DEFAULT_SITE_SERIES,
  EMPTY_SITE_DATA,
  mergeOverrides,
  type CmsProduct,
  type ModelImageAsset,
  type SiteData,
} from "./site-content";
import type { Language } from "./i18n";

type RawDoc = Record<string, unknown>;

async function loadSiteData(): Promise<SiteData> {
  try {
    const payload = await getPayload({ config });

    const [settingsEn, settingsZh, homepageEn, homepageZh] = await Promise.all([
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
      payload.findGlobal({
        slug: "homepage",
        locale: "en",
        fallbackLocale: false,
        depth: 1,
      }),
      payload.findGlobal({
        slug: "homepage",
        locale: "zh",
        fallbackLocale: false,
        depth: 1,
      }),
    ]);

    const buildOverride = (lang: Language, settings: unknown, homepage: unknown) =>
      mergeOverrides(mapSiteSettings(settings as RawDoc, lang), mapHomepage(homepage as RawDoc));

    let series = DEFAULT_SITE_SERIES;
    try {
      const [seriesEn, seriesZh] = await Promise.all([
        payload.find({
          collection: "product-series",
          locale: "en",
          fallbackLocale: false,
          depth: 1,
          sort: "sortOrder",
          limit: 100,
          pagination: false,
          where: { visible: { equals: true } },
        }),
        payload.find({
          collection: "product-series",
          locale: "zh",
          fallbackLocale: false,
          depth: 1,
          sort: "sortOrder",
          limit: 100,
          pagination: false,
          where: { visible: { equals: true } },
        }),
      ]);
      const rawEn = mapProductSeries(seriesEn.docs as unknown as RawDoc[], "en");
      const rawZh = mapProductSeries(seriesZh.docs as unknown as RawDoc[], "zh");
      if (rawEn.length > 0 || rawZh.length > 0) {
        const enItems = mergeSeriesFallback(rawEn, rawZh);
        const zhItems = mergeSeriesFallback(rawZh, rawEn);
        series = {
          en: enItems.length > 0 ? enItems : DEFAULT_SITE_SERIES.en,
          zh: zhItems.length > 0 ? zhItems : DEFAULT_SITE_SERIES.zh,
        };
      }
    } catch (error) {
      console.warn("Unable to load CMS product series; falling back to built-in series.", error);
    }

    return {
      content: {
        en: buildOverride("en", settingsEn, homepageEn),
        zh: buildOverride("zh", settingsZh, homepageZh),
      },
      assets: extractSiteAssets(settingsEn as RawDoc, homepageEn as RawDoc),
      series,
    };
  } catch (error) {
    console.warn("Unable to load CMS site content; falling back to built-in content.", error);
    return EMPTY_SITE_DATA;
  }
}

export const getSiteData = cache(loadSiteData);

async function loadModelImage(code: string): Promise<ModelImageAsset | undefined> {
  try {
    const payload = await getPayload({ config });
    const normalized = code.trim().toUpperCase();
    const [en, zh] = await Promise.all([
      payload.find({
        collection: "model-images",
        locale: "en",
        fallbackLocale: false,
        depth: 1,
        limit: 1,
        where: { modelCode: { equals: normalized } },
      }),
      payload.find({
        collection: "model-images",
        locale: "zh",
        fallbackLocale: false,
        depth: 1,
        limit: 1,
        where: { modelCode: { equals: normalized } },
      }),
    ]);
    return mapModelImage(
      en.docs[0] as unknown as RawDoc | undefined,
      zh.docs[0] as unknown as RawDoc | undefined,
    );
  } catch (error) {
    console.warn("Unable to load model image from CMS; continuing without it.", error);
    return undefined;
  }
}

export const getModelImage = cache(loadModelImage);

async function loadFeaturedProducts(): Promise<CmsProduct[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: "products",
      depth: 2,
      limit: 12,
      sort: "-updatedAt",
      where: {
        and: [{ published: { equals: true } }, { featured: { equals: true } }],
      },
    });
    return (result.docs as unknown as RawDoc[])
      .map(mapCmsProduct)
      .filter((product): product is CmsProduct => Boolean(product));
  } catch (error) {
    console.warn("Unable to load featured products from CMS; continuing without them.", error);
    return [];
  }
}

export const getFeaturedProducts = cache(loadFeaturedProducts);

async function loadCmsProductBySlug(slug: string): Promise<CmsProduct | undefined> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: "products",
      depth: 2,
      limit: 1,
      where: {
        and: [{ slug: { equals: slug.trim() } }, { published: { equals: true } }],
      },
    });
    const doc = result.docs[0] as unknown as RawDoc | undefined;
    return doc ? mapCmsProduct(doc) : undefined;
  } catch (error) {
    console.warn("Unable to load CMS product from database.", error);
    return undefined;
  }
}

export const getCmsProductBySlug = cache(loadCmsProductBySlug);
