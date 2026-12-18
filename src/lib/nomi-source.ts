import { getPayload, type Payload } from "payload";
import config from "@payload-config";
import { dictionaries, type Language } from "./i18n";
import {
  mapAboutPage,
  mapCmsProduct,
  mapFactoryPage,
  mapProductSeries,
  mapQualityPage,
  mapSharedCompliance,
} from "./cms-mappers";
import { buildNomiSnapshot, nomiExportBlockReason } from "./nomi-export";
import { mapNomiSettings } from "./nomi-settings";
import type {
  NomiExportResult,
  NomiSiteProfile,
  NomiSnapshot,
} from "./nomi-types";
import {
  mergeDictionary,
  type CmsProduct,
  type ProductSeriesItem,
} from "./site-content";

type RawDoc = Record<string, unknown>;

function isRecord(value: unknown): value is RawDoc {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asObject(value: unknown): RawDoc | undefined {
  return isRecord(value) ? value : undefined;
}

function getString(doc: RawDoc | undefined, key: string): string | undefined {
  const value = doc?.[key];
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

function extractSiteProfile(settingsDoc: RawDoc): NomiSiteProfile {
  const company = asObject(settingsDoc.company) ?? {};
  const contact = {
    email: getString(company, "salesEmail"),
    phone: getString(company, "phone"),
    whatsapp: getString(company, "whatsapp"),
  };
  return {
    nameZh: getString(company, "companyNameZh"),
    nameEn: getString(company, "companyNameEn"),
    address: getString(company, "companyAddress"),
    coreProducts: getString(company, "coreProducts"),
    businessScope: getString(company, "businessScope"),
    cooperation: getString(company, "cooperation"),
    portName: getString(company, "portName"),
    contact:
      contact.email || contact.phone || contact.whatsapp ? contact : undefined,
  };
}

interface LocaleData {
  site: NomiSiteProfile;
  series: ProductSeriesItem[];
  products: CmsProduct[];
  factoryPage: ReturnType<typeof mergeDictionary>["factoryPage"];
  qualityPage: ReturnType<typeof mergeDictionary>["qualityPage"];
  aboutPage: ReturnType<typeof mergeDictionary>["aboutPage"];
  compliance: ReturnType<typeof mapSharedCompliance>;
}

async function loadLocaleData(payload: Payload, locale: Language): Promise<LocaleData> {
  const [
    settingsDoc,
    seriesResult,
    productsResult,
    factoryDoc,
    qualityDoc,
    aboutDoc,
    complianceDoc,
  ] = await Promise.all([
    payload.findGlobal({
      slug: "site-settings",
      locale,
      fallbackLocale: false,
      depth: 1,
    }),
    payload.find({
      collection: "product-series",
      locale,
      fallbackLocale: false,
      depth: 1,
      sort: "sortOrder",
      pagination: false,
      where: { visible: { equals: true } },
    }),
    payload.find({
      collection: "products",
      locale,
      fallbackLocale: false,
      depth: 2,
      sort: "-updatedAt",
      pagination: false,
      where: { published: { equals: true } },
    }),
    payload.findGlobal({
      slug: "factory-page",
      locale,
      fallbackLocale: false,
      depth: 3,
    }),
    payload.findGlobal({
      slug: "quality-page",
      locale,
      fallbackLocale: false,
      depth: 3,
    }),
    payload.findGlobal({
      slug: "about-page",
      locale,
      fallbackLocale: false,
      depth: 3,
    }),
    payload.findGlobal({
      slug: "compliance",
      locale,
      fallbackLocale: false,
      depth: 3,
    }),
  ]);

  const rawSeriesDocs = seriesResult.docs as unknown as RawDoc[];
  const series = mapProductSeries(rawSeriesDocs, locale);
  const visibleSeriesIds = new Set(
    rawSeriesDocs
      .map((doc) => doc.id)
      .filter((id): id is string | number => typeof id === "string" || typeof id === "number")
      .map(String),
  );

  const products = (productsResult.docs as unknown as RawDoc[])
    .map(mapCmsProduct)
    .filter((product): product is CmsProduct => {
      if (!product) return false;
      if (product.seriesId && !visibleSeriesIds.has(product.seriesId)) return false;
      return true;
    });

  return {
    site: extractSiteProfile(settingsDoc as unknown as RawDoc),
    series,
    products,
    factoryPage: mergeDictionary(
      dictionaries[locale],
      mapFactoryPage(factoryDoc as unknown as RawDoc),
    ).factoryPage,
    qualityPage: mergeDictionary(
      dictionaries[locale],
      mapQualityPage(qualityDoc as unknown as RawDoc),
    ).qualityPage,
    aboutPage: mergeDictionary(
      dictionaries[locale],
      mapAboutPage(aboutDoc as unknown as RawDoc),
    ).aboutPage,
    compliance: mapSharedCompliance(complianceDoc as unknown as RawDoc),
  };
}

/**
 * Loads the NOMI settings and builds en/zh full snapshots from the current
 * Payload data. Returns null snapshots when the integration is disabled or
 * the site owner has not accepted disclosure.
 */
export async function loadNomiSnapshots(
  existingPayload?: Payload,
): Promise<NomiExportResult> {
  const payload = existingPayload ?? (await getPayload({ config }));
  const settingsDoc = await payload.findGlobal({ slug: "nomi-settings", depth: 0 });
  const settings = mapNomiSettings(settingsDoc as unknown as RawDoc);
  const generatedAt = new Date().toISOString();
  const blockedReason = nomiExportBlockReason(settings);

  if (blockedReason) {
    return {
      generatedAt,
      settings,
      blockedReason,
      snapshots: { en: null, zh: null },
    };
  }

  const [enData, zhData] = await Promise.all([
    loadLocaleData(payload, "en"),
    loadLocaleData(payload, "zh"),
  ]);

  const build = (locale: Language, data: LocaleData): NomiSnapshot | null =>
    buildNomiSnapshot({
      locale,
      settings,
      site: data.site,
      series: data.series,
      products: data.products,
      factoryPage: data.factoryPage,
      qualityPage: data.qualityPage,
      aboutPage: data.aboutPage,
      compliance: data.compliance,
      generatedAt,
    });

  return {
    generatedAt,
    settings,
    snapshots: {
      en: build("en", enData),
      zh: build("zh", zhData),
    },
  };
}
