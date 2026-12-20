import {
  dictionaries, type Language } from "./i18n";
import type {
  FactoryAuditItem,
  FactoryCertificateItem,
  FactoryEquipmentItem,
  FactoryExportStandardItem,
  FactoryFileAsset,
  FactoryImageAsset,
  FactoryPhotoItem,
  FactoryProductionType,
  FactoryReportItem,
  FactoryVideoItem,
  FactoryCapacityPeriod,
  FactoryOrderStatus,
  FactoryOrderTypeToken,
  FactoryTrialSupport,
} from "./factory-types";
import type {
  QualityFaqItem,
  QualityInspectionItem,
  QualityLabEquipmentItem,
  QualityProcessStep,
} from "./quality-types";
import type {
  AboutBusinessItem,
  AboutCultureItem,
  AboutExploreItem,
  AboutMarketItem,
  AboutMilestoneItem,
  AboutPageKey,
  AboutParagraph,
} from "./about-types";
import {
  defaultSeriesForLanguage,
  mergeOverrides,
  seriesIdFromCode,
  type CmsImage,
  type CmsProduct,
  type CmsProductGalleryItem,
  type CmsProductStyle,
  type DictionaryOverride,
  type HeroSlide,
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
  // The frontend uses these URLs anonymously; never emit a private media asset.
  if (!doc || doc.public !== true) return undefined;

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
  if (doc.public === true) image.public = true;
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

export function mapProductSeries(
  docs: RawDoc[],
  lang: Language,
  allowTemplateFallback = true,
): ProductSeriesItem[] {
  const defaults = allowTemplateFallback ? defaultSeriesForLanguage(lang) : [];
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
      name: getString(doc, "name") ?? fallback?.name ?? (allowTemplateFallback ? code : ""),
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
    styles: [],
  };
  const summary = getString(doc, "summary");
  if (summary) product.summary = summary;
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
  const seriesName = getString(seriesDoc, "name");
  if (seriesName) product.seriesName = seriesName;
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

  const styles: CmsProductStyle[] = [];
  for (const row of getRows(doc, "styles")) {
    const styleName = getString(row, "name");
    if (!styleName) continue;
    const style: CmsProductStyle = { name: styleName };
    const code = getString(row, "code");
    const description = getString(row, "description");
    const image = toImage(row.image);
    if (code) style.code = code;
    if (description) style.description = description;
    if (image) style.image = image;
    styles.push(style);
  }
  if (styles.length) product.styles = styles;
  if (!product.heroImage && styles[0]?.image) product.heroImage = styles[0].image;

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

function toExternalUrl(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("/")) return trimmed;
  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:" ? trimmed : undefined;
  } catch {
    return undefined;
  }
}

function toExternalImage(value: unknown): FactoryImageAsset | undefined {
  const url = toExternalUrl(value);
  return url ? { url } : undefined;
}

function toFileAsset(
  value: unknown,
  collection: "media" | "factory-files" = "factory-files",
): FactoryFileAsset | undefined {
  const doc = asObject(value);
  // Public page mappers must not render links to private uploaded documents.
  if (!doc || doc.public !== true) return undefined;
  const filename = getString(doc, "filename");
  const rawUrl = getString(doc, "url");
  let url: string | undefined;
  if (rawUrl) {
    if (rawUrl.startsWith("/")) {
      url = rawUrl;
    } else {
      try {
        const parsed = new URL(rawUrl);
        if (parsed.protocol === "http:" || parsed.protocol === "https:") url = rawUrl;
      } catch {
        // Ignore malformed URLs from stored docs.
      }
    }
  }
  if (!url && filename) url = `/api/${collection}/file/${encodeURIComponent(filename)}`;
  if (!url) return undefined;
  const asset: FactoryFileAsset = { url };
  if (filename) asset.filename = filename;
  const mimeType = getString(doc, "mimeType");
  if (mimeType) asset.mimeType = mimeType;
  return asset;
}

function resolveFile(row: RawDoc, prefix: string): FactoryFileAsset | undefined {
  const source = getString(row, `${prefix}Source`);
  const externalUrl = row[`${prefix}ExternalUrl`];

  // Respect the editor's explicit source choice; do not fall back to stale
  // external URLs when an uploaded file is private or missing.
  if (source === "external") {
    const external = toExternalUrl(externalUrl);
    return external ? { url: external } : undefined;
  }
  if (source === "upload") {
    return toFileAsset(row[`${prefix}Upload`], "factory-files");
  }

  // Legacy records without a source selector retain their historical fallback.
  return (
    toFileAsset(row[`${prefix}Upload`], "factory-files") ??
    (() => {
      const external = toExternalUrl(externalUrl);
      return external ? { url: external } : undefined;
    })()
  );
}

function resolveImage(row: RawDoc, prefix: string): FactoryImageAsset | undefined {
  const source = getString(row, `${prefix}Source`);
  const externalUrl = row[`${prefix}ExternalUrl`];

  if (source === "external") return toExternalImage(externalUrl);
  if (source === "upload") return toImage(row[`${prefix}Upload`]);

  // Legacy records without a source selector retain their historical fallback.
  return toImage(row[`${prefix}Upload`]) ?? toExternalImage(externalUrl);
}

function toVideoEmbedUrl(raw: string): string | undefined {
  try {
    const url = new URL(raw);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id ? `https://www.youtube.com/embed/${id}` : undefined;
    }
    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      if (url.pathname === "/watch") {
        const id = url.searchParams.get("v");
        return id ? `https://www.youtube.com/embed/${id}` : undefined;
      }
      const shorts = url.pathname.match(/^\/shorts\/([^/]+)/);
      if (shorts) return `https://www.youtube.com/embed/${shorts[1]}`;
      if (/^\/embed\/[^/]+/.test(url.pathname)) return raw;
      return undefined;
    }
    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const id = url.pathname.match(/(\d+)/)?.[1];
      return id ? `https://player.vimeo.com/video/${id}` : undefined;
    }
    if (host === "bilibili.com" || host === "m.bilibili.com") {
      const bvid = url.pathname.match(/\/video\/(BV[0-9A-Za-z]+)/)?.[1];
      return bvid ? `https://player.bilibili.com/player.html?bvid=${bvid}&page=1` : undefined;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function idOf(row: RawDoc, index: number): string {
  const raw = row.id;
  if (typeof raw === "string" || typeof raw === "number") return String(raw);
  return String(index + 1);
}

function setTextField(target: Record<string, unknown>, key: string, value: unknown): void {
  if (typeof value !== "string") return;
  const trimmed = value.trim();
  if (trimmed) target[key] = trimmed;
}

const CAPACITY_PERIODS = new Set<FactoryCapacityPeriod>(["day", "month", "year", "order"]);
const ORDER_TYPES = new Set<FactoryOrderTypeToken>([
  "regular",
  "oemOdm",
  "sample",
  "trial",
  "rush",
]);
const TRIAL_SUPPORT = new Set<FactoryTrialSupport>(["supported", "notSupported", "perProject"]);
const ORDER_STATUSES = new Set<FactoryOrderStatus>(["open", "tight", "paused", "perProject"]);

function mapStatusItems(value: unknown): { title: string; body: string; status?: string }[] {
  return getRows({ items: value }, "items").flatMap((row) => {
    const title = getString(row, "title");
    const body = getString(row, "body");
    if (!title || !body) return [];
    const status = getString(row, "status");
    return [status ? { title, body, status } : { title, body }];
  });
}

export function mapFactoryPage(doc: RawDoc): DictionaryOverride {
  const frag: Record<string, unknown> = {};

  const hero = asObject(doc.hero);
  if (hero) {
    for (const key of ["kicker", "title", "lead", "statusLabel", "statusValue", "heroTitle"]) {
      setTextField(frag, key, getString(hero, key));
    }
    const heroFacts = getRows(hero, "heroFacts").flatMap((row) => {
      const label = getString(row, "label");
      const value = getString(row, "value");
      return label && value ? [{ label, value }] : [];
    });
    if (heroFacts.length) frag.heroFacts = heroFacts;
  }

  const modules = asObject(doc.modules);
  if (modules) {
    const modulesFrag: Record<string, unknown> = {};

    const overview = asObject(modules.overview);
    if (overview) {
      const item: Record<string, unknown> = {};
      for (const key of ["title", "lead", "body", "note"]) {
        setTextField(item, key, getString(overview, key));
      }
      const facts = getRows(overview, "facts").flatMap((row) => {
        const label = getString(row, "label");
        const value = getString(row, "value");
        return label && value ? [{ label, value }] : [];
      });
      if (facts.length) item.facts = facts;
      if (hasKeys(item)) modulesFrag.overview = item;
    }

    for (const key of [
      "videos",
      "environment",
      "certifications",
      "reports",
      "exportStandards",
      "audits",
      "equipment",
    ]) {
      const group = asObject(modules[key]);
      if (!group) continue;
      const item: Record<string, unknown> = {};
      for (const field of ["title", "lead", "empty", "note"]) {
        setTextField(item, field, getString(group, field));
      }
      if (hasKeys(item)) modulesFrag[key] = item;
    }

    const processDoc = asObject(modules.process);
    if (processDoc) {
      const item: Record<string, unknown> = {};
      for (const field of ["title", "lead", "note"]) {
        setTextField(item, field, getString(processDoc, field));
      }
      const steps = getRows(processDoc, "steps").flatMap((row, index) => {
        const title = getString(row, "title");
        const body = getString(row, "body");
        if (!title || !body) return [];
        return [
          {
            step: getString(row, "step") ?? String(index + 1).padStart(2, "0"),
            title,
            body,
          },
        ];
      });
      if (steps.length) item.steps = steps;
      if (hasKeys(item)) modulesFrag.process = item;
    }

    const capacityDoc = asObject(modules.capacity);
    if (capacityDoc) {
      const item: Record<string, unknown> = {};
      for (const field of ["title", "lead", "empty", "note"]) {
        setTextField(item, field, getString(capacityDoc, field));
      }
      if (hasKeys(item)) modulesFrag.capacity = item;
    }

    for (const key of ["rnd", "warehouse"]) {
      const group = asObject(modules[key]);
      if (!group) continue;
      const item: Record<string, unknown> = {};
      for (const field of ["title", "lead", "note"]) {
        setTextField(item, field, getString(group, field));
      }
      const items = mapStatusItems(group.items);
      if (items.length) item.items = items;
      if (hasKeys(item)) modulesFrag[key] = item;
    }

    const cooperation = asObject(modules.cooperation);
    if (cooperation) {
      const item: Record<string, unknown> = {};
      for (const field of ["title", "lead", "note", "oemCta", "contactCta"]) {
        setTextField(item, field, getString(cooperation, field));
      }
      const items = getRows(cooperation, "items").flatMap((row) => {
        const title = getString(row, "title");
        const body = getString(row, "body");
        return title && body ? [{ title, body }] : [];
      });
      if (items.length) item.items = items;
      if (hasKeys(item)) modulesFrag.cooperation = item;
    }

    if (hasKeys(modulesFrag)) frag.modules = modulesFrag;
  }

  const videos: FactoryVideoItem[] = [];
  for (const [index, row] of getRows(doc, "videos").entries()) {
    if (row.visible === false) continue;
    const title = getString(row, "title");
    const file = resolveFile(row, "file");
    if (!title || !file) continue;
    const video: FactoryVideoItem = { id: idOf(row, index), title, url: file.url };
    const description = getString(row, "description");
    const location = getString(row, "location");
    const recordedAt = getString(row, "recordedAt");
    if (description) video.description = description;
    if (location) video.location = location;
    if (recordedAt) video.recordedAt = recordedAt;
    const embedUrl = toVideoEmbedUrl(file.url);
    if (embedUrl) video.embedUrl = embedUrl;
    const poster = resolveImage(row, "poster");
    if (poster) video.poster = poster;
    videos.push(video);
  }
  if (videos.length) frag.videos = videos;

  const gallery: FactoryPhotoItem[] = [];
  for (const [index, row] of getRows(doc, "gallery").entries()) {
    if (row.visible === false) continue;
    const title = getString(row, "title");
    const image = resolveImage(row, "image");
    if (!title || !image) continue;
    const photo: FactoryPhotoItem = { id: idOf(row, index), title, image };
    const description = getString(row, "description");
    const location = getString(row, "location");
    const takenAt = getString(row, "takenAt");
    if (description) photo.description = description;
    if (location) photo.location = location;
    if (takenAt) photo.takenAt = takenAt;
    gallery.push(photo);
  }
  if (gallery.length) frag.gallery = gallery;

  const equipmentList: FactoryEquipmentItem[] = [];
  for (const [index, row] of getRows(doc, "equipmentList").entries()) {
    if (row.visible === false) continue;
    const name = getString(row, "name");
    if (!name) continue;
    const item: FactoryEquipmentItem = { id: idOf(row, index), name };
    const brand = getString(row, "brand");
    const model = getString(row, "model");
    if (brand) item.brand = brand;
    if (model) item.model = model;
    const image = resolveImage(row, "image");
    if (image) item.image = image;
    equipmentList.push(item);
  }
  if (equipmentList.length) frag.equipmentList = equipmentList;

  const productionTypes: FactoryProductionType[] = [];
  for (const [index, row] of getRows(doc, "productionTypes").entries()) {
    if (row.visible === false) continue;
    const name = getString(row, "name");
    if (!name) continue;
    const item: FactoryProductionType = { id: idOf(row, index), name };

    const optionalFields = [
      "description",
      "capacityValue",
      "capacityUnit",
      "capacityBasis",
      "moq",
      "batchRange",
      "maxOrder",
      "trialRange",
      "trialLeadTime",
      "sampleNote",
      "leadTime",
      "leadTimeBasis",
      "peakSeasonNote",
      "statusUpdatedAt",
      "orderNote",
    ] as const;
    for (const field of optionalFields) {
      const value = getString(row, field);
      if (value) item[field] = value;
    }

    const period = getString(row, "capacityPeriod");
    if (period && CAPACITY_PERIODS.has(period as FactoryCapacityPeriod)) {
      item.capacityPeriod = period as FactoryCapacityPeriod;
    }
    const orderTypes = Array.isArray(row.orderTypes)
      ? row.orderTypes.filter(
          (value): value is FactoryOrderTypeToken =>
            typeof value === "string" && ORDER_TYPES.has(value as FactoryOrderTypeToken),
        )
      : [];
    if (orderTypes.length) item.orderTypes = orderTypes;
    const trialSupport = getString(row, "trialSupport");
    if (trialSupport && TRIAL_SUPPORT.has(trialSupport as FactoryTrialSupport)) {
      item.trialSupport = trialSupport as FactoryTrialSupport;
    }
    const orderStatus = getString(row, "orderStatus");
    if (orderStatus && ORDER_STATUSES.has(orderStatus as FactoryOrderStatus)) {
      item.orderStatus = orderStatus as FactoryOrderStatus;
    }
    productionTypes.push(item);
  }
  if (productionTypes.length) frag.productionTypes = productionTypes;

  return hasKeys(frag) ? ({ factoryPage: frag } as DictionaryOverride) : {};
}

export interface SharedComplianceData {
  certifications?: FactoryCertificateItem[];
  reports?: FactoryReportItem[];
  audits?: FactoryAuditItem[];
  exportStandards?: FactoryExportStandardItem[];
}

export function mapSharedCompliance(doc: RawDoc): SharedComplianceData {
  const out: Record<string, unknown> = {};

  const certifications: FactoryCertificateItem[] = [];
  for (const [index, row] of getRows(doc, "certifications").entries()) {
    if (row.visible === false) continue;
    const title = getString(row, "title");
    const file = resolveFile(row, "file");
    if (!title || !file) continue;
    const item: FactoryCertificateItem = { id: idOf(row, index), title, file };
    const issuer = getString(row, "issuer");
    const certificateNumber = getString(row, "certificateNumber");
    const scope = getString(row, "scope");
    const validUntil = getString(row, "validUntil");
    const summary = getString(row, "summary");
    if (issuer) item.issuer = issuer;
    if (certificateNumber) item.certificateNumber = certificateNumber;
    if (scope) item.scope = scope;
    if (validUntil) item.validUntil = validUntil;
    if (summary) item.summary = summary;
    const thumbnail = resolveImage(row, "thumbnail");
    if (thumbnail) item.thumbnail = thumbnail;
    certifications.push(item);
  }
  if (certifications.length) out.certifications = certifications;

  const reports: FactoryReportItem[] = [];
  for (const [index, row] of getRows(doc, "reports").entries()) {
    if (row.visible === false) continue;
    const title = getString(row, "title");
    const file = resolveFile(row, "file");
    if (!title || !file) continue;
    const item: FactoryReportItem = { id: idOf(row, index), title, file };
    const reportType = getString(row, "reportType");
    const reportNumber = getString(row, "reportNumber");
    const lab = getString(row, "lab");
    const productModel = getString(row, "productModel");
    const material = getString(row, "material");
    const issuedAt = getString(row, "issuedAt");
    const validUntil = getString(row, "validUntil");
    const summary = getString(row, "summary");
    if (reportType) item.reportType = reportType;
    if (reportNumber) item.reportNumber = reportNumber;
    if (lab) item.lab = lab;
    if (productModel) item.productModel = productModel;
    if (material) item.material = material;
    if (issuedAt) item.issuedAt = issuedAt;
    if (validUntil) item.validUntil = validUntil;
    if (summary) item.summary = summary;
    const thumbnail = resolveImage(row, "thumbnail");
    if (thumbnail) item.thumbnail = thumbnail;
    reports.push(item);
  }
  if (reports.length) out.reports = reports;

  const audits: FactoryAuditItem[] = [];
  for (const [index, row] of getRows(doc, "audits").entries()) {
    if (row.visible === false) continue;
    const title = getString(row, "title");
    const file = resolveFile(row, "file");
    if (!title || !file) continue;
    const item: FactoryAuditItem = { id: idOf(row, index), title, file };
    const auditType = getString(row, "auditType");
    const auditor = getString(row, "auditor");
    const auditedAt = getString(row, "auditedAt");
    const result = getString(row, "result");
    const summary = getString(row, "summary");
    if (auditType) item.auditType = auditType;
    if (auditor) item.auditor = auditor;
    if (auditedAt) item.auditedAt = auditedAt;
    if (result) item.result = result;
    if (summary) item.summary = summary;
    audits.push(item);
  }
  if (audits.length) out.audits = audits;

  const exportStandards: FactoryExportStandardItem[] = [];
  for (const [index, row] of getRows(doc, "exportStandards").entries()) {
    if (row.visible === false) continue;
    const standard = getString(row, "standard");
    if (!standard) continue;
    const item: FactoryExportStandardItem = { id: idOf(row, index), standard };
    const market = getString(row, "market");
    const requirement = getString(row, "requirement");
    const documents = getString(row, "documents");
    if (market) item.market = market;
    if (requirement) item.requirement = requirement;
    if (documents) item.documents = documents;
    const file = resolveFile(row, "file");
    if (file) item.file = file;
    exportStandards.push(item);
  }
  if (exportStandards.length) out.exportStandards = exportStandards;

  return out as SharedComplianceData;
}

export function mapQualityPage(doc: RawDoc): DictionaryOverride {
  const frag: Record<string, unknown> = {};

  const hero = asObject(doc.hero);
  if (hero) {
    for (const key of ["kicker", "title", "lead", "statusLabel", "statusValue", "heroTitle"]) {
      setTextField(frag, key, getString(hero, key));
    }
    const heroFacts = getRows(hero, "heroFacts").flatMap((row) => {
      const label = getString(row, "label");
      const value = getString(row, "value");
      return label && value ? [{ label, value }] : [];
    });
    if (heroFacts.length) frag.heroFacts = heroFacts;
  }

  const processSteps: QualityProcessStep[] = [];
  for (const [index, row] of getRows(doc, "processSteps").entries()) {
    const title = getString(row, "title");
    const body = getString(row, "body");
    if (!title || !body) continue;
    const step: QualityProcessStep = {
      step: getString(row, "step") ?? String(index + 1).padStart(2, "0"),
      title,
      body,
    };
    for (const field of ["inspectionPoints", "method", "record"] as const) {
      const value = getString(row, field);
      if (value) step[field] = value;
    }
    processSteps.push(step);
  }
  if (processSteps.length) frag.processSteps = processSteps;

  const inspectionItems: QualityInspectionItem[] = [];
  for (const [index, row] of getRows(doc, "inspectionItems").entries()) {
    const item = getString(row, "item");
    if (!item) continue;
    const entry: QualityInspectionItem = { id: idOf(row, index), item };
    for (const field of ["method", "criteria", "record"] as const) {
      const value = getString(row, field);
      if (value) entry[field] = value;
    }
    inspectionItems.push(entry);
  }
  if (inspectionItems.length) frag.inspectionItems = inspectionItems;

  const labPhotos: FactoryPhotoItem[] = [];
  for (const [index, row] of getRows(doc, "labPhotos").entries()) {
    if (row.visible === false) continue;
    const title = getString(row, "title");
    const image = resolveImage(row, "image");
    if (!title || !image) continue;
    const photo: FactoryPhotoItem = { id: idOf(row, index), title, image };
    const description = getString(row, "description");
    const location = getString(row, "location");
    const takenAt = getString(row, "takenAt");
    if (description) photo.description = description;
    if (location) photo.location = location;
    if (takenAt) photo.takenAt = takenAt;
    labPhotos.push(photo);
  }
  if (labPhotos.length) frag.labPhotos = labPhotos;

  const labEquipment: QualityLabEquipmentItem[] = [];
  for (const [index, row] of getRows(doc, "labEquipment").entries()) {
    if (row.visible === false) continue;
    const name = getString(row, "name");
    if (!name) continue;
    const entry: QualityLabEquipmentItem = { id: idOf(row, index), name };
    for (const field of ["brand", "model", "purpose"] as const) {
      const value = getString(row, field);
      if (value) entry[field] = value;
    }
    const image = resolveImage(row, "image");
    if (image) entry.image = image;
    labEquipment.push(entry);
  }
  if (labEquipment.length) frag.labEquipment = labEquipment;

  const approachItems = mapStatusItems(doc.approachItems);
  if (approachItems.length) frag.approachItems = approachItems;
  const traceabilityItems = mapStatusItems(doc.traceabilityItems);
  if (traceabilityItems.length) frag.traceabilityItems = traceabilityItems;

  const faqs: QualityFaqItem[] = [];
  for (const [index, row] of getRows(doc, "faqs").entries()) {
    const question = getString(row, "question");
    const answer = getString(row, "answer");
    if (!question || !answer) continue;
    faqs.push({ id: idOf(row, index), question, answer });
  }
  if (faqs.length) frag.faqs = faqs;

  const modules = asObject(doc.modules);
  if (modules) {
    const modulesFrag: Record<string, unknown> = {};
    for (const key of [
      "approach",
      "process",
      "inspection",
      "lab",
      "certifications",
      "reports",
      "exportStandards",
      "audits",
      "traceability",
      "faq",
    ]) {
      const group = asObject(modules[key]);
      if (!group) continue;
      const item: Record<string, unknown> = {};
      for (const field of ["title", "lead", "empty", "note", "ctaLabel"]) {
        setTextField(item, field, getString(group, field));
      }
      if (hasKeys(item)) modulesFrag[key] = item;
    }
    if (hasKeys(modulesFrag)) frag.modules = modulesFrag;
  }

  return hasKeys(frag) ? ({ qualityPage: frag } as DictionaryOverride) : {};
}

const ABOUT_PAGE_KEYS = new Set<AboutPageKey>(["factory", "oemOdm", "quality", "products"]);

export function mapAboutPage(doc: RawDoc): DictionaryOverride {
  const frag: Record<string, unknown> = {};

  const hero = asObject(doc.hero);
  if (hero) {
    for (const key of ["kicker", "title", "lead", "statusLabel", "statusValue", "heroTitle"]) {
      setTextField(frag, key, getString(hero, key));
    }
    const heroFacts = getRows(hero, "heroFacts").flatMap((row) => {
      const label = getString(row, "label");
      const value = getString(row, "value");
      return label && value ? [{ label, value }] : [];
    });
    if (heroFacts.length) frag.heroFacts = heroFacts;
  }

  const overviewParagraphs: AboutParagraph[] = [];
  for (const [index, row] of getRows(doc, "overviewParagraphs").entries()) {
    const text = getString(row, "text");
    if (!text) continue;
    overviewParagraphs.push({ id: idOf(row, index), text });
  }
  if (overviewParagraphs.length) frag.overviewParagraphs = overviewParagraphs;

  const overviewFacts = getRows(doc, "overviewFacts").flatMap((row) => {
    const label = getString(row, "label");
    const value = getString(row, "value");
    return label && value ? [{ label, value }] : [];
  });
  if (overviewFacts.length) frag.overviewFacts = overviewFacts;

  setTextField(frag, "nameNote", getString(doc, "nameNote"));

  const businessItems: AboutBusinessItem[] = [];
  for (const [index, row] of getRows(doc, "businessItems").entries()) {
    const title = getString(row, "title");
    const body = getString(row, "body");
    if (!title || !body) continue;
    const item: AboutBusinessItem = { id: idOf(row, index), title, body };
    const linkLabel = getString(row, "linkLabel");
    const linkHref = toExternalUrl(row.linkHref);
    if (linkHref) item.linkHref = linkHref;
    if (linkLabel) item.linkLabel = linkLabel;
    businessItems.push(item);
  }
  if (businessItems.length) frag.businessItems = businessItems;

  const strengthItems = mapStatusItems(doc.strengthItems);
  if (strengthItems.length) frag.strengthItems = strengthItems;

  const milestones: AboutMilestoneItem[] = [];
  for (const [index, row] of getRows(doc, "milestones").entries()) {
    const title = getString(row, "title");
    const body = getString(row, "body");
    if (!title || !body) continue;
    const item: AboutMilestoneItem = { id: idOf(row, index), title, body };
    const period = getString(row, "period");
    const status = getString(row, "status");
    if (period) item.period = period;
    if (status) item.status = status;
    milestones.push(item);
  }
  if (milestones.length) frag.milestones = milestones;

  const cultureItems: AboutCultureItem[] = [];
  for (const [index, row] of getRows(doc, "cultureItems").entries()) {
    const title = getString(row, "title");
    const body = getString(row, "body");
    if (!title || !body) continue;
    const item: AboutCultureItem = { id: idOf(row, index), title, body };
    const label = getString(row, "label");
    if (label) item.label = label;
    cultureItems.push(item);
  }
  if (cultureItems.length) frag.cultureItems = cultureItems;

  const markets: AboutMarketItem[] = [];
  for (const [index, row] of getRows(doc, "markets").entries()) {
    const name = getString(row, "name");
    const detail = getString(row, "detail");
    if (!name || !detail) continue;
    markets.push({ id: idOf(row, index), name, detail });
  }
  if (markets.length) frag.markets = markets;
  setTextField(frag, "portNote", getString(doc, "portNote"));

  const exploreItems: AboutExploreItem[] = [];
  for (const [index, row] of getRows(doc, "exploreItems").entries()) {
    const pageKey = getString(row, "pageKey");
    if (!pageKey || !ABOUT_PAGE_KEYS.has(pageKey as AboutPageKey)) continue;
    const title = getString(row, "title");
    const body = getString(row, "body");
    if (!title || !body) continue;
    const item: AboutExploreItem = {
      id: idOf(row, index),
      pageKey: pageKey as AboutPageKey,
      title,
      body,
    };
    const linkLabel = getString(row, "linkLabel");
    if (linkLabel) item.linkLabel = linkLabel;
    exploreItems.push(item);
  }
  if (exploreItems.length) frag.exploreItems = exploreItems;

  const modules = asObject(doc.modules);
  if (modules) {
    const modulesFrag: Record<string, unknown> = {};
    for (const key of [
      "overview",
      "business",
      "strengths",
      "history",
      "culture",
      "certifications",
      "markets",
      "explore",
      "contact",
    ]) {
      const group = asObject(modules[key]);
      if (!group) continue;
      const item: Record<string, unknown> = {};
      for (const field of ["title", "lead", "empty", "note", "download", "ctaLabel", "oemCtaLabel"]) {
        setTextField(item, field, getString(group, field));
      }
      if (hasKeys(item)) modulesFrag[key] = item;
    }
    if (hasKeys(modulesFrag)) frag.modules = modulesFrag;
  }

  return hasKeys(frag) ? ({ aboutPage: frag } as DictionaryOverride) : {};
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
