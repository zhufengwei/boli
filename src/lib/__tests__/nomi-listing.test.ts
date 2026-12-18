import { describe, expect, it } from "vitest";
import {
  NOMI_LISTING_CONSENT_VERSION,
  NOMI_LISTING_KIND,
  NOMI_LISTING_SCHEMA_VERSION,
  buildNomiSiteListing,
  mapNomiListingSettings,
  nomiListingBlockReason,
  type NomiListingBuildInput,
  type NomiListingSettings,
} from "@/lib/nomi-listing";
import type { CmsProduct, ProductSeriesItem } from "@/lib/site-content";

function authorizedSettings(
  overrides: Partial<NomiListingSettings> = {},
): NomiListingSettings {
  return {
    enabled: true,
    siteUrl: "https://www.example.com/",
    includeProducts: true,
    includeContact: false,
    consent: {
      accepted: true,
      ownerName: "Example Glass Co., Ltd.",
      ownerEmail: "owner@example.com",
      acceptedAt: "2026-12-19",
      version: NOMI_LISTING_CONSENT_VERSION,
    },
    ...overrides,
  };
}

const seriesEn: ProductSeriesItem[] = [
  {
    id: "sc",
    docId: "10",
    code: "SC",
    name: "Single-Wall Glass Cups",
    description: "English cups description",
    image: { url: "/api/media/file/sc.png", public: true },
  },
  {
    id: "dc",
    docId: "20",
    code: "DC",
    name: "Double-Wall Glass Cups",
    description: "English double-wall description",
  },
];
const seriesZh: ProductSeriesItem[] = [
  {
    id: "sc",
    docId: "10",
    code: "SC",
    name: "单层玻璃杯",
    description: "中文单层杯描述",
    image: { url: "/api/media/file/sc.png" },
  },
  {
    id: "dc",
    docId: "20",
    code: "DC",
    name: "双层玻璃杯",
  },
];

const products: CmsProduct[] = [
  {
    id: "100",
    name: "Cup A",
    nameZh: "玻璃杯 A",
    slug: "cup-a",
    featured: false,
    summary: "Cup A summary",
    summaryZh: "玻璃杯 A 中文简介",
    seriesId: "10",
    heroImage: { url: "/api/media/file/cup-a.png", public: true },
    gallery: [],
    styles: [],
  },
  {
    id: "101",
    name: "Cup B",
    slug: "cup-b",
    featured: false,
    seriesId: "20",
    gallery: [],
    styles: [],
  },
  {
    id: "102",
    name: "Hidden Series Cup",
    slug: "hidden-cup",
    featured: false,
    seriesId: "99",
    gallery: [],
    styles: [],
  },
  {
    id: "103",
    name: "Unassigned Cup",
    slug: "unassigned-cup",
    featured: false,
    gallery: [],
    styles: [],
  },
];

function buildInput(overrides: Partial<NomiListingBuildInput> = {}): NomiListingBuildInput {
  return {
    settings: authorizedSettings(),
    siteUrl: "https://www.example.com/",
    profile: {
      nameZh: "诸城市鑫亿源玻璃科技有限公司",
      nameEn: "ZHUCHENG XINTYIYUAN GLASS PRODUCTS CO., LTD",
      summary: { en: "English summary", zh: "中文简介" },
      address: {
        en: "Zhucheng City, Weifang, Shandong, China",
        zh: "中国山东省潍坊市诸城市",
      },
      coreProducts: { en: "Glassware", zh: "玻璃器具" },
      businessScope: { en: "R&D, production, sales", zh: "研发、生产、销售" },
      cooperation: { en: "OEM/ODM", zh: "OEM/ODM" },
      port: { en: "Qingdao Port", zh: "青岛港" },
      logo: { url: "/api/media/file/logo.png", public: true },
      contact: {
        email: "sales@example.com",
        phone: "+86 000 0000",
        whatsapp: "  ",
      },
    },
    series: { en: seriesEn, zh: seriesZh },
    products,
    generatedAt: "2026-12-19T00:00:00.000Z",
    ...overrides,
  };
}

describe("NOMI listing settings", () => {
  it("maps missing or empty settings to safe disabled defaults", () => {
    expect(mapNomiListingSettings(undefined)).toEqual({
      enabled: false,
      siteUrl: undefined,
      includeProducts: true,
      includeContact: false,
      consent: {
        accepted: false,
        ownerName: undefined,
        ownerEmail: undefined,
        acceptedAt: undefined,
        version: undefined,
      },
    });
  });

  it("maps explicit settings and preserves false includeProducts", () => {
    const settings = mapNomiListingSettings({
      enabled: true,
      siteUrl: " https://example.com/ ",
      includeProducts: false,
      includeContact: true,
      consent: {
        accepted: true,
        ownerName: " Owner ",
        ownerEmail: "owner@example.com",
        acceptedAt: "2026-12-19",
        version: "NOMI-LISTING-v1",
      },
    });

    expect(settings).toEqual({
      enabled: true,
      siteUrl: "https://example.com/",
      includeProducts: false,
      includeContact: true,
      consent: {
        accepted: true,
        ownerName: "Owner",
        ownerEmail: "owner@example.com",
        acceptedAt: "2026-12-19",
        version: "NOMI-LISTING-v1",
      },
    });
  });

  it("blocks listing until enabled and all consent fields are recorded", () => {
    expect(nomiListingBlockReason(authorizedSettings())).toBeUndefined();
    expect(nomiListingBlockReason(authorizedSettings({ enabled: false }))).toMatch(/disabled/);
    expect(
      nomiListingBlockReason(
        authorizedSettings({ consent: { ...authorizedSettings().consent, accepted: false } }),
      ),
    ).toMatch(/consent/i);
    expect(
      nomiListingBlockReason(
        authorizedSettings({ consent: { ...authorizedSettings().consent, ownerName: undefined } }),
      ),
    ).toMatch(/owner name/i);
    expect(
      nomiListingBlockReason(
        authorizedSettings({ consent: { ...authorizedSettings().consent, ownerEmail: undefined } }),
      ),
    ).toMatch(/owner email/i);
    expect(
      nomiListingBlockReason(
        authorizedSettings({ consent: { ...authorizedSettings().consent, acceptedAt: undefined } }),
      ),
    ).toMatch(/accepted time/i);
    expect(
      nomiListingBlockReason(
        authorizedSettings({ consent: { ...authorizedSettings().consent, version: undefined } }),
      ),
    ).toMatch(/version/i);
  });
});

describe("NOMI site listing builder", () => {
  it("returns null when listing is not authorized", () => {
    expect(
      buildNomiSiteListing(buildInput({ settings: authorizedSettings({ enabled: false }) })),
    ).toBeNull();
    expect(
      buildNomiSiteListing(
        buildInput({
          settings: authorizedSettings({
            consent: { ...authorizedSettings().consent, accepted: false },
          }),
        }),
      ),
    ).toBeNull();
  });

  it("builds the bilingual public listing with visible categories and published products only", () => {
    const feed = buildNomiSiteListing(buildInput());

    expect(feed).not.toBeNull();
    expect(feed!.schemaVersion).toBe(NOMI_LISTING_SCHEMA_VERSION);
    expect(feed!.kind).toBe(NOMI_LISTING_KIND);
    expect(feed!.generatedAt).toBe("2026-12-19T00:00:00.000Z");
    expect(feed!.consent).toEqual({
      version: NOMI_LISTING_CONSENT_VERSION,
      acceptedAt: "2026-12-19",
    });

    expect(feed!.site.url).toBe("https://www.example.com");
    expect(feed!.site.nameZh).toBe("诸城市鑫亿源玻璃科技有限公司");
    expect(feed!.site.nameEn).toBe("ZHUCHENG XINTYIYUAN GLASS PRODUCTS CO., LTD");
    expect(feed!.site.summary).toEqual({ en: "English summary", zh: "中文简介" });
    expect(feed!.site.address).toEqual({
      en: "Zhucheng City, Weifang, Shandong, China",
      zh: "中国山东省潍坊市诸城市",
    });
    expect(feed!.site.logoUrl).toBe("https://www.example.com/api/media/file/logo.png");
    expect(feed!.site.contact).toBeUndefined();

    expect(feed!.pages).toEqual({
      home: "https://www.example.com/",
      products: "https://www.example.com/products",
      factory: "https://www.example.com/factory",
      oemOdm: "https://www.example.com/oem-odm",
      quality: "https://www.example.com/quality-control",
      about: "https://www.example.com/about",
      contact: "https://www.example.com/contact",
    });

    expect(feed!.categories).toEqual([
      {
        id: "10",
        code: "SC",
        name: { en: "Single-Wall Glass Cups", zh: "单层玻璃杯" },
        description: { en: "English cups description", zh: "中文单层杯描述" },
        url: "https://www.example.com/products#collection-sc",
        imageUrl: "https://www.example.com/api/media/file/sc.png",
      },
      {
        id: "20",
        code: "DC",
        name: { en: "Double-Wall Glass Cups", zh: "双层玻璃杯" },
        description: { en: "English double-wall description" },
        url: "https://www.example.com/products#collection-dc",
      },
    ]);

    expect(feed!.products).toEqual([
      {
        id: "100",
        slug: "cup-a",
        name: { en: "Cup A", zh: "玻璃杯 A" },
        summary: { en: "Cup A summary", zh: "玻璃杯 A 中文简介" },
        categoryCode: "SC",
        url: "https://www.example.com/products/cup-a",
        imageUrl: "https://www.example.com/api/media/file/cup-a.png",
      },
      {
        id: "101",
        slug: "cup-b",
        name: { en: "Cup B" },
        categoryCode: "DC",
        url: "https://www.example.com/products/cup-b",
      },
    ]);
    expect(feed!.products.map((product) => product.slug)).not.toContain("hidden-cup");
    expect(feed!.products.map((product) => product.slug)).not.toContain("unassigned-cup");
  });

  it("includes trimmed public contact details only when opted in", () => {
    const feed = buildNomiSiteListing(
      buildInput({ settings: authorizedSettings({ includeContact: true }) }),
    );
    expect(feed?.site.contact).toEqual({
      email: "sales@example.com",
      phone: "+86 000 0000",
    });

    const feedWithoutContact = buildNomiSiteListing(
      buildInput({
        settings: authorizedSettings({ includeContact: true }),
        profile: { ...buildInput().profile, contact: undefined },
      }),
    );
    expect(feedWithoutContact?.site.contact).toBeUndefined();
  });

  it("omits categories and products when product listing is disabled", () => {
    const feed = buildNomiSiteListing(
      buildInput({ settings: authorizedSettings({ includeProducts: false }) }),
    );
    expect(feed?.categories).toEqual([]);
    expect(feed?.products).toEqual([]);
    expect(feed?.site.nameEn).toBe("ZHUCHENG XINTYIYUAN GLASS PRODUCTS CO., LTD");
  });

  it("omits missing translations instead of copying another language", () => {
    const feed = buildNomiSiteListing(
      buildInput({
        series: {
          en: seriesEn,
          zh: [{ id: "sc", docId: "10", code: "SC", name: "单层玻璃杯" }],
        },
        products: [],
      }),
    );

    expect(feed?.categories[0].name).toEqual({
      en: "Single-Wall Glass Cups",
      zh: "单层玻璃杯",
    });
    expect(feed?.categories[1].name).toEqual({ en: "Double-Wall Glass Cups" });
  });

  it("omits media URLs unless the asset is explicitly public", () => {
    const input = buildInput({
      profile: { ...buildInput().profile, logo: { url: "/api/media/file/private-logo.png" } },
      series: {
        en: seriesEn.map((item) => ({ ...item, image: { url: "/api/media/file/private-category.png" } })),
        zh: seriesZh,
      },
      products: products.map((item) => ({
        ...item,
        heroImage: { url: "/api/media/file/private-product.png" },
      })),
    });
    const feed = buildNomiSiteListing(input);
    expect(feed?.site.logoUrl).toBeUndefined();
    expect(feed?.categories[0].imageUrl).toBeUndefined();
    expect(feed?.products[0].imageUrl).toBeUndefined();
  });

  it("does not publish a category code as its localized name", () => {
    const feed = buildNomiSiteListing(buildInput({
      series: {
        en: [{ id: "sc", docId: "10", code: "SC", name: "" }],
        zh: [],
      },
      products: [],
    }));
    expect(feed?.categories).toEqual([]);
  });

  it("returns null when the site URL cannot be resolved", () => {
    expect(buildNomiSiteListing(buildInput({ siteUrl: "not a url" }))).toBeNull();
  });
});
