import { describe, expect, it } from "vitest";
import {
  CATALOG_COLLECTIONS,
  TOTAL_MODELS,
  allModelSlugs,
  catalogStatsForSeries,
  collectionCount,
  findModelByCode,
  findModelBySlug,
  formatModelCode,
  interpolateCatalogStats,
  modelHref,
  modelRangeLabel,
  modelsForCollection,
} from "@/lib/catalog";

describe("catalog data", () => {
  it("contains the four collections with the required counts", () => {
    expect(CATALOG_COLLECTIONS.map((collection) => collection.id)).toEqual(["sc", "dc", "st", "wk"]);
    expect(CATALOG_COLLECTIONS.map((collection) => collectionCount(collection))).toEqual([30, 13, 18, 17]);
    expect(TOTAL_MODELS).toBe(78);
  });

  it("generates exact model ranges for every series", () => {
    const expected: Record<string, string[]> = {
      sc: Array.from({ length: 30 }, (_, index) => `SC-${String(index + 1).padStart(3, "0")}`),
      dc: Array.from({ length: 13 }, (_, index) => `DC-${String(index + 1).padStart(3, "0")}`),
      st: Array.from({ length: 18 }, (_, index) => `ST-${String(index + 1).padStart(3, "0")}`),
      wk: Array.from({ length: 17 }, (_, index) => `WK-${String(index + 1).padStart(3, "0")}`),
    };

    for (const collection of CATALOG_COLLECTIONS) {
      expect(modelsForCollection(collection)).toEqual(expected[collection.id]);
    }
  });

  it("formats model codes with three digits", () => {
    expect(formatModelCode("SC", 1)).toBe("SC-001");
    expect(formatModelCode("WK", 17)).toBe("WK-017");
  });

  it("labels ranges with the first and last model", () => {
    expect(CATALOG_COLLECTIONS.map(modelRangeLabel)).toEqual([
      "SC-001 – SC-030",
      "DC-001 – DC-013",
      "ST-001 – ST-018",
      "WK-001 – WK-017",
    ]);
  });

  it("resolves valid model codes and slugs", () => {
    const sc = findModelByCode("sc-004");
    expect(sc?.code).toBe("SC-004");
    expect(sc?.collection.id).toBe("sc");
    expect(sc?.number).toBe(4);

    const wk = findModelBySlug("wk-017");
    expect(wk?.code).toBe("WK-017");
    expect(wk?.collection.id).toBe("wk");
  });

  it("rejects out-of-range and malformed codes", () => {
    expect(findModelByCode("SC-000")).toBeNull();
    expect(findModelByCode("SC-031")).toBeNull();
    expect(findModelByCode("DC-014")).toBeNull();
    expect(findModelByCode("ST-019")).toBeNull();
    expect(findModelByCode("WK-018")).toBeNull();
    expect(findModelByCode("XX-001")).toBeNull();
    expect(findModelByCode("SC-1")).toBeNull();
    expect(findModelBySlug("classic-tumbler")).toBeNull();
  });

  it("computes catalog statistics from the currently visible series", () => {
    const defaults = CATALOG_COLLECTIONS.map((collection) => ({ code: collection.prefix }));
    expect(catalogStatsForSeries(defaults)).toEqual({ seriesCount: 4, modelCount: 78 });
    expect(catalogStatsForSeries([...defaults, { code: "NEW-1" }])).toEqual({
      seriesCount: 5,
      modelCount: 78,
    });
    expect(catalogStatsForSeries([{ code: "SC" }])).toEqual({ seriesCount: 1, modelCount: 30 });
    expect(
      catalogStatsForSeries([{ code: "NEW", docId: "7" }], [
        { seriesId: "7" },
        { seriesId: "7" },
        { seriesId: "8" },
      ]),
    ).toEqual({ seriesCount: 1, modelCount: 2 });
    expect(catalogStatsForSeries([])).toEqual({ seriesCount: 0, modelCount: 0 });
    expect(
      interpolateCatalogStats("{seriesCount} collections. {modelCount} catalog models.", {
        seriesCount: 5,
        modelCount: 78,
      }),
    ).toBe("5 collections. 78 catalog models.");
    expect(
      interpolateCatalogStats("Explore {modelCount} models", { seriesCount: 1, modelCount: 1 }),
    ).toBe("Explore 1 model");
    expect(
      interpolateCatalogStats("{seriesCount} collections. {modelCount} catalog models.", {
        seriesCount: 1,
        modelCount: 1,
      }),
    ).toBe("1 collection. 1 catalog model.");
  });

  it("lists 78 unique model slugs and model detail links", () => {
    const slugs = allModelSlugs();
    expect(slugs).toHaveLength(78);
    expect(new Set(slugs).size).toBe(78);
    expect(slugs[0]).toBe("sc-001");
    expect(slugs[77]).toBe("wk-017");
    expect(modelHref("ST-012")).toBe("/products/st-012");
  });
});
