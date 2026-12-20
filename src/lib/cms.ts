import { cache } from "react";
import { getPayload } from "payload";
import config from "@payload-config";
import {
  extractSiteAssets,
  mapAboutPage,
  mapCmsProduct,
  mapFactoryPage,
  mapHomepage,
  mapProductSeries,
  mapQualityPage,
  mapSharedCompliance,
  mapSiteSettings,
  mergeSeriesFallback,
  type SharedComplianceData,
} from "./cms-mappers";
import {
  EMPTY_SITE_CONTENT,
  EMPTY_SITE_DATA,
  EMPTY_SITE_SERIES,
  mergeOverrides,
  type CmsProduct,
  type DictionaryOverride,
  type SiteContent,
  type SiteData,
  type SiteSeries,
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
      mergeOverrides(
        mapSiteSettings(settings as RawDoc, lang),
        mapHomepage(homepage as RawDoc),
      );

    let series: SiteSeries = EMPTY_SITE_SERIES;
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
      series = {
        en: mergeSeriesFallback(rawEn, rawZh),
        zh: mergeSeriesFallback(rawZh, rawEn),
      };
    } catch (error) {
      console.warn("Unable to load CMS product series.", error);
    }

    return {
      content: {
        en: buildOverride("en", settingsEn, homepageEn),
        zh: buildOverride("zh", settingsZh, homepageZh),
      },
      assets: extractSiteAssets(settingsEn as unknown as RawDoc, homepageEn as unknown as RawDoc),
      series,
    };
  } catch (error) {
    console.warn("Unable to load CMS site content; falling back to built-in content.", error);
    return EMPTY_SITE_DATA;
  }
}

export const getSiteData = cache(loadSiteData);

async function loadSharedCompliance(): Promise<{ en: SharedComplianceData; zh: SharedComplianceData }> {
  try {
    const payload = await getPayload({ config });
    const [complianceEn, complianceZh] = await Promise.all([
      payload.findGlobal({
        slug: "compliance",
        locale: "en",
        fallbackLocale: false,
        depth: 3,
      }),
      payload.findGlobal({
        slug: "compliance",
        locale: "zh",
        fallbackLocale: false,
        depth: 3,
      }),
    ]);
    return {
      en: mapSharedCompliance(complianceEn as unknown as RawDoc),
      zh: mapSharedCompliance(complianceZh as unknown as RawDoc),
    };
  } catch (error) {
    console.warn("Unable to load shared compliance content.", error);
    return { en: {}, zh: {} };
  }
}

function combineFactoryPage(base: DictionaryOverride, shared: SharedComplianceData): DictionaryOverride {
  return { factoryPage: { ...(base.factoryPage ?? {}), ...shared } } as DictionaryOverride;
}

async function loadFactoryPageContent(): Promise<SiteContent> {
  try {
    const payload = await getPayload({ config });
    const [factoryPageEn, factoryPageZh, shared] = await Promise.all([
      payload.findGlobal({
        slug: "factory-page",
        locale: "en",
        fallbackLocale: false,
        depth: 3,
      }),
      payload.findGlobal({
        slug: "factory-page",
        locale: "zh",
        fallbackLocale: false,
        depth: 3,
      }),
      loadSharedCompliance(),
    ]);
    return {
      en: combineFactoryPage(mapFactoryPage(factoryPageEn as unknown as RawDoc), shared.en),
      zh: combineFactoryPage(mapFactoryPage(factoryPageZh as unknown as RawDoc), shared.zh),
    };
  } catch (error) {
    console.warn("Unable to load CMS factory page content; falling back to built-in content.", error);
    return EMPTY_SITE_CONTENT;
  }
}

/**
 * Loaded only by the `/factory` route — the factory-page global is large and
 * slow to query, so it must not block every page through the root layout.
 */
export const getFactoryPageContent = cache(loadFactoryPageContent);

function combineQualityPage(base: DictionaryOverride, shared: SharedComplianceData): DictionaryOverride {
  return { qualityPage: { ...(base.qualityPage ?? {}), ...shared } } as DictionaryOverride;
}

async function loadQualityPageContent(): Promise<SiteContent> {
  try {
    const payload = await getPayload({ config });
    const [qualityEn, qualityZh, shared] = await Promise.all([
      payload.findGlobal({
        slug: "quality-page",
        locale: "en",
        fallbackLocale: false,
        depth: 3,
      }),
      payload.findGlobal({
        slug: "quality-page",
        locale: "zh",
        fallbackLocale: false,
        depth: 3,
      }),
      loadSharedCompliance(),
    ]);
    return {
      en: combineQualityPage(mapQualityPage(qualityEn as unknown as RawDoc), shared.en),
      zh: combineQualityPage(mapQualityPage(qualityZh as unknown as RawDoc), shared.zh),
    };
  } catch (error) {
    console.warn("Unable to load CMS quality page content; falling back to built-in content.", error);
    return EMPTY_SITE_CONTENT;
  }
}

/** Loaded only by the `/quality-control` route. */
export const getQualityPageContent = cache(loadQualityPageContent);

function combineAboutPage(base: DictionaryOverride, shared: SharedComplianceData): DictionaryOverride {
  const section: Record<string, unknown> = { ...(base.aboutPage ?? {}) };
  if (shared.certifications) section.certifications = shared.certifications;
  return { aboutPage: section } as DictionaryOverride;
}

async function loadAboutPageContent(): Promise<SiteContent> {
  try {
    const payload = await getPayload({ config });
    const [aboutEn, aboutZh, shared] = await Promise.all([
      payload.findGlobal({
        slug: "about-page",
        locale: "en",
        fallbackLocale: false,
        depth: 3,
      }),
      payload.findGlobal({
        slug: "about-page",
        locale: "zh",
        fallbackLocale: false,
        depth: 3,
      }),
      loadSharedCompliance(),
    ]);
    return {
      en: combineAboutPage(mapAboutPage(aboutEn as unknown as RawDoc), shared.en),
      zh: combineAboutPage(mapAboutPage(aboutZh as unknown as RawDoc), shared.zh),
    };
  } catch (error) {
    console.warn("Unable to load CMS about page content; falling back to built-in content.", error);
    return EMPTY_SITE_CONTENT;
  }
}

/** Loaded only by the `/about` route. */
export const getAboutPageContent = cache(loadAboutPageContent);

async function loadPublishedProducts(): Promise<CmsProduct[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: "products",
      depth: 2,
      limit: 100,
      sort: "-updatedAt",
      where: { published: { equals: true } },
    });
    return (result.docs as unknown as RawDoc[])
      .map(mapCmsProduct)
      .filter((product): product is CmsProduct => Boolean(product));
  } catch (error) {
    console.warn("Unable to load published products from CMS; continuing without them.", error);
    return [];
  }
}

export const getPublishedProducts = cache(loadPublishedProducts);

async function loadFeaturedProducts(): Promise<CmsProduct[]> {
  const products = await getPublishedProducts();
  return products.filter((product) => product.featured);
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
