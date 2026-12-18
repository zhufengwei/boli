export type CollectionId = "sc" | "dc" | "st" | "wk";

export interface ProductCollection {
  id: CollectionId;
  prefix: string;
  /** First model number in the series (inclusive). */
  start: number;
  /** Last model number in the series (inclusive). */
  end: number;
}

/**
 * Four catalog series from the company brief: 30 + 13 + 18 + 17 = 78 models.
 * No specifications, capacities or prices are invented here — those are
 * confirmed per model on inquiry.
 */
export const CATALOG_COLLECTIONS: readonly ProductCollection[] = [
  { id: "sc", prefix: "SC", start: 1, end: 30 },
  { id: "dc", prefix: "DC", start: 1, end: 13 },
  { id: "st", prefix: "ST", start: 1, end: 18 },
  { id: "wk", prefix: "WK", start: 1, end: 17 },
];

export function formatModelCode(prefix: string, number: number): string {
  return `${prefix}-${String(number).padStart(3, "0")}`;
}

export function modelsForCollection(collection: ProductCollection): string[] {
  const models: string[] = [];
  for (let number = collection.start; number <= collection.end; number += 1) {
    models.push(formatModelCode(collection.prefix, number));
  }
  return models;
}

export function findCatalogCollectionByCode(code: string): ProductCollection | undefined {
  const normalized = code.trim().toUpperCase();
  return CATALOG_COLLECTIONS.find(
    (collection) =>
      collection.prefix.toUpperCase() === normalized || collection.id.toUpperCase() === normalized,
  );
}

export function collectionCount(collection: ProductCollection): number {
  return collection.end - collection.start + 1;
}

export interface CatalogStats {
  seriesCount: number;
  modelCount: number;
}

export function catalogStatsForSeries(
  series: readonly { code: string; docId?: string }[],
  products: readonly { seriesId?: string }[] = [],
): CatalogStats {
  let modelCount = 0;
  for (const item of series) {
    const collection = findCatalogCollectionByCode(item.code);
    if (collection) {
      modelCount += collectionCount(collection);
    } else if (item.docId) {
      modelCount += products.filter((product) => product.seriesId === item.docId).length;
    }
  }
  return { seriesCount: series.length, modelCount };
}

export function interpolateCatalogStats(template: string, stats: CatalogStats): string {
  return template
    .replace(/\{seriesCount\}/g, String(stats.seriesCount))
    .replace(/\{modelCount\}/g, String(stats.modelCount))
    .replace(/\b1 collections\b/g, "1 collection")
    .replace(/\b1 catalog models\b/g, "1 catalog model")
    .replace(/\b1 models\b/g, "1 model");
}

export function modelRangeLabel(collection: ProductCollection): string {
  return `${formatModelCode(collection.prefix, collection.start)} – ${formatModelCode(collection.prefix, collection.end)}`;
}

export const TOTAL_MODELS = CATALOG_COLLECTIONS.reduce(
  (total, collection) => total + collectionCount(collection),
  0,
);

export function collectionAnchorId(id: string): string {
  return `collection-${id}`;
}

export function modelSlug(modelCode: string): string {
  return modelCode.toLowerCase();
}

export function modelHref(modelCode: string): string {
  return `/products/${modelSlug(modelCode)}`;
}

export interface ModelLookup {
  code: string;
  number: number;
  collection: ProductCollection;
}

/** Resolve a model code (e.g. "SC-004") to its series and position. */
export function findModelByCode(code: string): ModelLookup | null {
  const normalized = code.trim().toUpperCase();
  const match = /^([A-Z]{2})-(\d{3})$/.exec(normalized);
  if (!match) return null;
  const [, prefix, digits] = match;
  const number = Number(digits);
  const collection = CATALOG_COLLECTIONS.find((item) => item.prefix === prefix);
  if (!collection || number < collection.start || number > collection.end) return null;
  return { code: formatModelCode(prefix, number), number, collection };
}

/** Resolve a URL slug (e.g. "sc-004") to its model. */
export function findModelBySlug(slug: string): ModelLookup | null {
  const match = /^([a-z]{2})-(\d{3})$/.exec(slug.trim().toLowerCase());
  if (!match) return null;
  return findModelByCode(`${match[1].toUpperCase()}-${match[2]}`);
}

export function allModelSlugs(): string[] {
  return CATALOG_COLLECTIONS.flatMap((collection) =>
    modelsForCollection(collection).map(modelSlug),
  );
}
