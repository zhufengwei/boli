import {
  dictionaries, type Language } from "./i18n";
import {
  defaultSeriesForLanguage,
  mergeOverrides,
  seriesIdFromCode,
  type CmsImage,
  type CmsProduct,
  type CmsProductGalleryItem,
  type DictionaryOverride,
  type HeroSlide,
  type ModelImageAsset,
  type ProductSeriesItem,
  type SiteAssets,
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

function getRows(doc: RawDoc | undefined, key: string): RawDoc[] {
  const value = doc?.[key];
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord);
}

function put<T extends object>(target: T, key: keyof T, value: unknown): void {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed) {
      (target as Record<string, unknown>)[String(key)] = trimmed;
    }
    return;
  }
  if (value !== undefined && value !== null) {
    (target as Record<string, unknown>)[String(key)] = value;
  }
}

function hasKeys(value: object): boolean {
  return Object.keys(value).length > 0;
}

const LEGACY_COUNT_COPY: Record<string, string> = {
  "Explore 78 models": "Explore {modelCount} models",
  "查看 78 个型号": "查看 {modelCount} 个型号",
  "Four collections. 78 catalog models.": "{seriesCount} collections. {modelCount} catalog models.",
  "四大系列，78 个目录型号。": "{seriesCount} 大系列，{modelCount} 个目录型号。",
};

function normalizeCountCopy(value: string | undefined): string | undefined {
  if (!value) return value;
  return LEGACY_COUNT_COPY[value] ?? value;
}

const SERIES_FACT_LABELS = new Set(["product collections", "大产品系列"]);
const MODEL_FACT_LABELS = new Set(["catalog models", "个目录型号"]);

function normalizeFactValue(
  value: string | undefined,
  label: string | undefined,
): string | undefined {
  if (!label) return value;
  if (SERIES_FACT_LABELS.has(label)) return "{seriesCount}";
  if (MODEL_FACT_LABELS.has(label)) return "{modelCount}";
  return value;
}

function toImage(value: unknown): CmsImage | undefined {
  const doc = asObject(value);
  if (!doc) return undefined;

  const rawUrl = typeof doc.url === "string" ? doc.url : undefined;
  let url: string | undefined;
  if (rawUrl?.startsWith("/api/media/file/")) {
    url = rawUrl;
  } else if (typeof doc.filename === "string" && doc.filename) {
    url = `/api/media/file/${encodeURIComponent(doc.filename)}`;
  } else if (rawUrl) {
    try {
      const parsed = new URL(rawUrl, "http://local");
      url = `${parsed.pathname}${parsed.search}`;
    } catch {
      url = rawUrl;
    }
  }
  if (!url) return undefined;

  const image: CmsImage = { url };
  const alt = getString(doc, "alt");
  if (alt) image.alt = alt;
  if (typeof doc.width === "number") image.width = doc.width;
  if (typeof doc.height === "number") image.height = doc.height;
  return image;
}

export function mapSiteSettings(doc: RawDoc, lang: Language): DictionaryOverride {
  let result: DictionaryOverride = {};
  const add = (fragment: DictionaryOverride) => {
    result = mergeOverrides(result, fragment);
  };

  const brand = asObject(doc.brand);
  if (brand) {
    const brandFrag: NonNullable<DictionaryOverride["brand"]> = {};
    put(brandFrag, "wordmark", getString(brand, "brandWordmark"));
    put(brandFrag, "subline", getString(brand, "brandSubline"));
    if (hasKeys(brandFrag)) add({ brand: brandFrag });

    const metaFrag: NonNullable<DictionaryOverride["meta"]> = {};
    put(metaFrag, "title", getString(brand, "siteTitle"));
    put(metaFrag, "description", getString(brand, "siteDescription"));
    if (hasKeys(metaFrag)) add({ meta: metaFrag });
  }

  const company = asObject(doc.company);
  if (company) {
    const companyNameZh = getString(company, "companyNameZh");
    const companyNameEn = getString(company, "companyNameEn");
    const address = getString(company, "companyAddress");
    const portName = getString(company, "portName");
    const portRoute = getString(company, "portRoute");
    const coreProducts = getString(company, "coreProducts");
    const businessScope = getString(company, "businessScope");
    const cooperation = getString(company, "cooperation");
    const email = getString(company, "salesEmail");
    const phone = getString(company, "phone");
    const whatsapp = getString(company, "whatsapp");

    const factValues = [
      companyNameZh,
      companyNameEn,
      address,
      coreProducts,
      businessScope,
      cooperation,
    ];
    if (factValues.some(Boolean)) {
      const baseFacts = dictionaries[lang].profile.facts;
      const facts = baseFacts.map((fact, index) => ({
        label: fact.label,
        value: factValues[index] ?? fact.value,
      }));
      add({ profile: { facts } });
    }

    const footerFrag: NonNullable<DictionaryOverride["footer"]> = {};
    put(footerFrag, "companyNameZh", companyNameZh);
    put(
      footerFrag,
      "companyNameEn",
      getString(company, "footerCompanyNameEn") ?? companyNameEn,
    );
    if (hasKeys(footerFrag)) add({ footer: footerFrag });

    const contactFrag: NonNullable<DictionaryOverride["contact"]> = {};
    put(contactFrag, "address", address);
    put(contactFrag, "portValue", portName);
    put(contactFrag, "email", email);
    put(contactFrag, "phone", phone);
    put(contactFrag, "whatsapp", whatsapp);
    if (hasKeys(contactFrag)) add({ contact: contactFrag });

    const marketsFrag: NonNullable<DictionaryOverride["markets"]> = {};
    put(marketsFrag, "portValue", portName);
    put(marketsFrag, "portNote", portRoute);
    if (hasKeys(marketsFrag)) add({ markets: marketsFrag });
  }

  const footer = asObject(doc.footer);
  if (footer) {
    const footerFrag: NonNullable<DictionaryOverride["footer"]> = {};
    put(footerFrag, "tagline", getString(footer, "footerTagline"));
    put(footerFrag, "visualNote", getString(footer, "footerVisualNote"));
    put(footerFrag, "complianceNote", getString(footer, "footerComplianceNote"));
    put(footerFrag, "rights", getString(footer, "footerRights"));
    if (hasKeys(footerFrag)) add({ footer: footerFrag });
  }

  return result;
}

export function mapProductSeries(docs: RawDoc[], lang: Language): ProductSeriesItem[] {
  const defaults = defaultSeriesForLanguage(lang);
  const items: ProductSeriesItem[] = [];

  for (const doc of docs) {
    if (doc.visible === false) continue;
    const code = getString(doc, "code")?.toUpperCase();
    if (!code) continue;

    const fallback = defaults.find((item) => item.code === code);
    const rawId = doc.id;
    const docId =
      typeof rawId === "string" || typeof rawId === "number" ? String(rawId) : undefined;
    const item: ProductSeriesItem = {
      id: seriesIdFromCode(code),
      ...(docId ? { docId } : {}),
      code,
      name: getString(doc, "name") ?? fallback?.name ?? code,
    };
    const description = getString(doc, "description") ?? fallback?.description;
    if (description) item.description = description;
    const imageAlt = getString(doc, "imageAlt") ?? fallback?.imageAlt;
    if (imageAlt) item.imageAlt = imageAlt;
    const image = toImage(doc.image);
    if (image) item.image = image;
    items.push(item);
  }

  return items;
}

export function mergeSeriesFallback(
  items: ProductSeriesItem[],
  fallback: ProductSeriesItem[],
): ProductSeriesItem[] {
  return items.map((item) => {
    const alt = fallback.find((candidate) => candidate.id === item.id);
    if (!alt) return item;
    return {
      ...item,
      ...(item.name === item.code && alt.name !== alt.code ? { name: alt.name } : {}),
      ...(item.description === undefined && alt.description
        ? { description: alt.description }
        : {}),
      ...(item.imageAlt === undefined && alt.imageAlt ? { imageAlt: alt.imageAlt } : {}),
    };
  });
}

export function mapModelImage(enDoc?: RawDoc, zhDoc?: RawDoc): ModelImageAsset | undefined {
  const en = asObject(enDoc);
  const zh = asObject(zhDoc);
  const image = toImage(en?.image) ?? toImage(zh?.image);
  if (!image) return undefined;

  const alt: Partial<Record<Language, string>> = {};
  const enAlt = getString(en, "alt");
  const zhAlt = getString(zh, "alt");
  if (enAlt) alt.en = enAlt;
  if (zhAlt) alt.zh = zhAlt;

  const caption: Partial<Record<Language, string>> = {};
  const enCaption = getString(en, "caption");
  const zhCaption = getString(zh, "caption");
  if (enCaption) caption.en = enCaption;
  if (zhCaption) caption.zh = zhCaption;

  const asset: ModelImageAsset = { image };
  if (hasKeys(alt)) asset.alt = alt;
  if (hasKeys(caption)) asset.caption = caption;
  return asset;
}

export function mapCmsProduct(doc: RawDoc): CmsProduct | undefined {
  const name = getString(doc, "name");
  const slug = getString(doc, "slug");
  const rawId = doc.id;
  const id =
    typeof rawId === "string" || typeof rawId === "number" ? String(rawId) : undefined;
  if (!name || !slug || !id) return undefined;

  const product: CmsProduct = {
    id,
    name,
    slug,
    featured: doc.featured === true,
    gallery: [],
  };
  const summary = getString(doc, "summary");
  if (summary) product.summary = summary;
  const category = asObject(doc.category);
  const categoryName = getString(category, "name");
  if (categoryName) product.categoryName = categoryName;
  const rawSeries = doc.series;
  const seriesDoc = asObject(rawSeries);
  const seriesId = seriesDoc
    ? typeof seriesDoc.id === "string" || typeof seriesDoc.id === "number"
      ? String(seriesDoc.id)
      : undefined
    : typeof rawSeries === "string" || typeof rawSeries === "number"
      ? String(rawSeries)
      : undefined;
  if (seriesId) product.seriesId = seriesId;
  const heroImage = toImage(doc.heroImage);
  if (heroImage) product.heroImage = heroImage;

  const gallery: CmsProductGalleryItem[] = [];
  for (const row of getRows(doc, "gallery")) {
    const image = toImage(row.image);
    if (!image) continue;
    const item: CmsProductGalleryItem = { image };
    const alt = getString(row, "alt");
    if (alt) item.alt = alt;
    gallery.push(item);
  }
  if (gallery.length) product.gallery = gallery;

  const material = getString(doc, "material");
  const capacity = getString(doc, "capacity");
  const dimensions = getString(doc, "dimensions");
  const weight = getString(doc, "weight");
  const customization = getString(doc, "customization");
  const moq = getString(doc, "moq");
  if (material) product.material = material;
  if (capacity) product.capacity = capacity;
  if (dimensions) product.dimensions = dimensions;
  if (weight) product.weight = weight;
  if (customization) product.customization = customization;
  if (moq) product.moq = moq;

  return product;
}

export function mapHomepage(doc: RawDoc): DictionaryOverride {
  let result: DictionaryOverride = {};
  const add = (fragment: DictionaryOverride) => {
    result = mergeOverrides(result, fragment);
  };

  const hero = asObject(doc.hero);
  if (hero) {
    const frag: NonNullable<DictionaryOverride["hero"]> = {};
    put(frag, "kicker", getString(hero, "kicker"));
    put(frag, "title", getString(hero, "title"));
    put(frag, "body", getString(hero, "body"));
    put(frag, "primaryCta", normalizeCountCopy(getString(hero, "primaryCta")));
    put(frag, "secondaryCta", getString(hero, "secondaryCta"));
    put(frag, "indexTitle", getString(hero, "indexTitle"));
    put(frag, "visualAria", getString(hero, "visualAlt"));
    put(frag, "visualCaption", getString(hero, "visualCaption"));
    const facts = getRows(hero, "facts")
      .map((row) => {
        const label = getString(row, "label");
        const value = normalizeFactValue(getString(row, "value"), label);
        return { value, label };
      })
      .filter((row): row is { value: string; label: string } => Boolean(row.value && row.label));
    if (facts.length) frag.facts = facts;
    if (hasKeys(frag)) add({ hero: frag });
  }

  const profile = asObject(doc.profile);
  if (profile) {
    const frag: NonNullable<DictionaryOverride["profile"]> = {};
    put(frag, "kicker", getString(profile, "kicker"));
    put(frag, "title", getString(profile, "title"));
    put(frag, "lead", getString(profile, "lead"));
    put(frag, "body", getString(profile, "body"));
    put(frag, "factsTitle", getString(profile, "factsTitle"));
    put(frag, "nameNote", getString(profile, "nameNote"));
    put(frag, "portNote", getString(profile, "portNote"));
    if (hasKeys(frag)) add({ profile: frag });
  }

  const catalog = asObject(doc.catalog);
  const catalogFrag: NonNullable<DictionaryOverride["catalog"]> = {};
  if (catalog) {
    put(catalogFrag, "kicker", getString(catalog, "kicker"));
    put(catalogFrag, "title", normalizeCountCopy(getString(catalog, "title")));
    put(catalogFrag, "body", getString(catalog, "body"));
    put(catalogFrag, "note", getString(catalog, "note"));
  }
  if (hasKeys(catalogFrag)) add({ catalog: catalogFrag });

  const factory = asObject(doc.factory);
  if (factory) {
    const frag: NonNullable<DictionaryOverride["factory"]> = {};
    put(frag, "kicker", getString(factory, "kicker"));
    put(frag, "title", getString(factory, "title"));
    put(frag, "lead", getString(factory, "lead"));
    put(frag, "visualAria", getString(factory, "visualAlt"));
    put(frag, "visualCaption", getString(factory, "visualCaption"));
    put(frag, "processTitle", getString(factory, "processTitle"));
    put(frag, "capacityNote", getString(factory, "capacityNote"));

    const pillars = getRows(factory, "pillars")
      .map((row) => ({
        title: getString(row, "title"),
        body: getString(row, "body"),
      }))
      .filter((row): row is { title: string; body: string } => Boolean(row.title && row.body));
    if (pillars.length) frag.pillars = pillars;

    const process = getRows(factory, "process")
      .map((row) => ({
        step: getString(row, "step"),
        title: getString(row, "title"),
        body: getString(row, "body"),
      }))
      .filter(
        (row): row is { step: string; title: string; body: string } =>
          Boolean(row.step && row.title && row.body),
      );
    if (process.length) frag.process = process;

    const diagramSteps = getRows(factory, "diagramSteps")
      .map((row) => getString(row, "label"))
      .filter((label): label is string => Boolean(label));
    if (diagramSteps.length) frag.diagramSteps = diagramSteps;

    if (hasKeys(frag)) add({ factory: frag });
  }

  const quality = asObject(doc.quality);
  if (quality) {
    const frag: NonNullable<DictionaryOverride["quality"]> = {};
    put(frag, "kicker", getString(quality, "kicker"));
    put(frag, "title", getString(quality, "title"));
    put(frag, "lead", getString(quality, "lead"));
    put(frag, "checkpointsTitle", getString(quality, "checkpointsTitle"));
    put(frag, "noticeTitle", getString(quality, "noticeTitle"));
    put(frag, "noticeTag", getString(quality, "noticeTag"));
    put(frag, "noticeBody", getString(quality, "noticeBody"));
    put(frag, "note", getString(quality, "note"));
    const checkpoints = getRows(quality, "checkpoints")
      .map((row) => ({
        title: getString(row, "title"),
        body: getString(row, "body"),
      }))
      .filter((row): row is { title: string; body: string } => Boolean(row.title && row.body));
    if (checkpoints.length) frag.checkpoints = checkpoints;
    if (hasKeys(frag)) add({ quality: frag });
  }

  const markets = asObject(doc.markets);
  if (markets) {
    const frag: NonNullable<DictionaryOverride["markets"]> = {};
    put(frag, "kicker", getString(markets, "kicker"));
    put(frag, "title", getString(markets, "title"));
    put(frag, "lead", getString(markets, "lead"));
    put(frag, "portLabel", getString(markets, "portLabel"));
    put(frag, "routeCaption", getString(markets, "routeCaption"));
    put(frag, "routeImageAlt", getString(markets, "routeImageAlt"));
    const regions = getRows(markets, "regions")
      .map((row) => ({
        name: getString(row, "name"),
        detail: getString(row, "detail"),
      }))
      .filter((row): row is { name: string; detail: string } => Boolean(row.name && row.detail));
    if (regions.length) frag.regions = regions;
    if (hasKeys(frag)) add({ markets: frag });
  }

  const contact = asObject(doc.contact);
  if (contact) {
    const frag: NonNullable<DictionaryOverride["contact"]> = {};
    put(frag, "kicker", getString(contact, "kicker"));
    put(frag, "title", getString(contact, "title"));
    put(frag, "lead", getString(contact, "lead"));
    put(frag, "nameNote", getString(contact, "nameNote"));
    put(frag, "formTitle", getString(contact, "formTitle"));
    put(frag, "formNote", getString(contact, "formNote"));
    put(frag, "emailPending", getString(contact, "emailPending"));
    put(frag, "phonePending", getString(contact, "phonePending"));
    if (hasKeys(frag)) add({ contact: frag });
  }

  return result;
}

export function extractSiteAssets(settingsDoc: RawDoc, homepageDoc: RawDoc): SiteAssets {
  const assets: SiteAssets = {};

  const logo = toImage(asObject(settingsDoc.brand)?.logo);
  if (logo) assets.logo = logo;

  const hero = asObject(homepageDoc.hero);
  const heroImage = toImage(hero?.image);
  if (heroImage) assets.hero = heroImage;

  const heroSlides: HeroSlide[] = [];
  for (const [index, row] of getRows(hero, "slides").entries()) {
    const image = toImage(row.image);
    if (!image) continue;
    const rawId = row.id;
    const id =
      typeof rawId === "string" && rawId.trim()
        ? rawId.trim()
        : typeof rawId === "number"
          ? String(rawId)
          : String(index + 1);
    const slide: HeroSlide = { id, image };
    const alt = getString(row, "alt");
    if (alt) slide.alt = alt;
    const caption = getString(row, "caption");
    if (caption) slide.caption = caption;
    heroSlides.push(slide);
  }
  if (heroSlides.length) assets.heroSlides = heroSlides;

  const factory = toImage(asObject(homepageDoc.factory)?.image);
  if (factory) assets.factory = factory;

  const route = toImage(asObject(homepageDoc.markets)?.routeImage);
  if (route) assets.route = route;

  return assets;
}
