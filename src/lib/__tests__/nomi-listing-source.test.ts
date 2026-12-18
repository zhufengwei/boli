// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  NOMI_LISTING_CONSENT_VERSION,
  NOMI_LISTING_KIND,
  NOMI_LISTING_SCHEMA_VERSION,
} from "@/lib/nomi-listing";

const mocks = vi.hoisted(() => ({
  getPayload: vi.fn(),
  findGlobal: vi.fn(),
  find: vi.fn(),
}));

vi.mock("payload", () => ({
  getPayload: mocks.getPayload,
}));

import { loadNomiSiteListing } from "@/lib/nomi-listing-source";

const authorizedListingDoc = {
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
};

const settingsEnRaw = {
  brand: {
    siteDescription: "English site description",
    logo: { url: "/api/media/file/logo.png", alt: "Logo" },
  },
  company: {
    companyNameZh: "诸城市鑫亿源玻璃科技有限公司",
    companyNameEn: "ZHUCHENG XINTYIYUAN GLASS PRODUCTS CO., LTD",
    companyAddress: "Zhucheng City, Weifang, Shandong, China",
    portName: "Qingdao Port",
    coreProducts: "High-borosilicate glassware",
    businessScope: "R&D, production, sales",
    cooperation: "OEM/ODM, custom sampling",
    salesEmail: "sales@example.com",
    phone: "+86 000 0000",
  },
};

const settingsZhRaw = {
  brand: { siteDescription: "中文网站描述" },
  company: {
    companyNameZh: "诸城市鑫亿源玻璃科技有限公司",
    companyNameEn: "ZHUCHENG XINTYIYUAN GLASS PRODUCTS CO., LTD",
    companyAddress: "中国山东省潍坊市诸城市",
    portName: "青岛港",
    coreProducts: "高硼硅玻璃器具",
    businessScope: "研发、生产、销售",
    cooperation: "OEM/ODM、来样加工",
    salesEmail: "sales@example.com",
    phone: "+86 000 0000",
  },
};

const seriesEnRaw = [
  {
    id: 10,
    code: "sc",
    name: "Single-Wall Glass Cups",
    description: "English cups description",
    image: { url: "/api/media/file/sc.png" },
    visible: true,
  },
  {
    id: 11,
    code: "hidden",
    name: "Hidden Series",
    visible: false,
  },
];
const seriesZhRaw = [
  {
    id: 10,
    code: "sc",
    name: "单层玻璃杯",
    description: "中文单层杯描述",
    image: { url: "/api/media/file/sc.png" },
    visible: true,
  },
  {
    id: 11,
    code: "hidden",
    name: "隐藏系列",
    visible: false,
  },
];

const productDocs = [
  {
    id: 100,
    name: "Cup A",
    slug: "cup-a",
    summary: "Cup A summary",
    series: 10,
    heroImage: { url: "/api/media/file/cup-a.png" },
    published: true,
  },
  {
    id: 101,
    name: "Hidden Series Cup",
    slug: "hidden-cup",
    series: 11,
    published: true,
  },
];
const productDocsZh = [
  {
    ...productDocs[0],
    name: "玻璃杯 A",
    summary: "玻璃杯 A 中文介绍",
  },
  {
    ...productDocs[1],
    name: "隐藏分类产品",
  },
];

function installPayloadMock() {
  mocks.findGlobal.mockImplementation(async (args: { slug: string; locale?: string }) => {
    if (args.slug === "nomi-listing") return authorizedListingDoc;
    if (args.slug === "site-settings") {
      return args.locale === "zh" ? settingsZhRaw : settingsEnRaw;
    }
    return {};
  });
  mocks.find.mockImplementation(async (args: { collection: string; locale?: string }) => {
    if (args.collection === "product-series") {
      return { docs: args.locale === "zh" ? seriesZhRaw : seriesEnRaw };
    }
    if (args.collection === "products") {
      return { docs: args.locale === "zh" ? productDocsZh : productDocs };
    }
    return { docs: [] };
  });
  mocks.getPayload.mockResolvedValue({
    findGlobal: mocks.findGlobal,
    find: mocks.find,
  });
}

describe("loadNomiSiteListing", () => {
  beforeEach(() => {
    mocks.getPayload.mockReset();
    mocks.findGlobal.mockReset();
    mocks.find.mockReset();
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns an error when Payload cannot be initialized", async () => {
    mocks.getPayload.mockRejectedValue(new Error("database unavailable"));
    await expect(loadNomiSiteListing()).resolves.toEqual({ status: "error" });
  });

  it("treats missing settings as disabled without reading site data", async () => {
    mocks.getPayload.mockResolvedValue({
      findGlobal: mocks.findGlobal.mockResolvedValue({}),
      find: mocks.find,
    });
    const result = await loadNomiSiteListing();
    expect(result.status).toBe("disabled");
    expect(mocks.findGlobal).toHaveBeenCalledTimes(1);
    expect(mocks.find).not.toHaveBeenCalled();
  });

  it("treats settings read errors as disabled", async () => {
    mocks.getPayload.mockResolvedValue({
      findGlobal: mocks.findGlobal.mockRejectedValue(new Error("relation does not exist")),
      find: mocks.find,
    });
    const result = await loadNomiSiteListing();
    expect(result.status).toBe("disabled");
    expect(mocks.find).not.toHaveBeenCalled();
  });

  it("keeps listing disabled when consent is incomplete", async () => {
    mocks.getPayload.mockResolvedValue({
      findGlobal: mocks.findGlobal.mockResolvedValue({
        ...authorizedListingDoc,
        consent: { ...authorizedListingDoc.consent, acceptedAt: "" },
      }),
      find: mocks.find,
    });
    const result = await loadNomiSiteListing();
    expect(result.status).toBe("disabled");
    expect(mocks.find).not.toHaveBeenCalled();
  });

  it("builds the public feed from visible series and published products", async () => {
    installPayloadMock();
    const result = await loadNomiSiteListing({ generatedAt: "2026-12-19T00:00:00.000Z" });

    expect(result.status).toBe("ok");
    if (result.status !== "ok") return;
    const { feed } = result;

    expect(feed.schemaVersion).toBe(NOMI_LISTING_SCHEMA_VERSION);
    expect(feed.kind).toBe(NOMI_LISTING_KIND);
    expect(feed.generatedAt).toBe("2026-12-19T00:00:00.000Z");
    expect(feed.site).toMatchObject({
      url: "https://www.example.com",
      nameZh: "诸城市鑫亿源玻璃科技有限公司",
      nameEn: "ZHUCHENG XINTYIYUAN GLASS PRODUCTS CO., LTD",
      summary: { en: "English site description", zh: "中文网站描述" },
      address: {
        en: "Zhucheng City, Weifang, Shandong, China",
        zh: "中国山东省潍坊市诸城市",
      },
      coreProducts: { en: "High-borosilicate glassware", zh: "高硼硅玻璃器具" },
      port: { en: "Qingdao Port", zh: "青岛港" },
      logoUrl: "https://www.example.com/api/media/file/logo.png",
    });
    expect(feed.site.contact).toBeUndefined();
    expect(feed.categories).toHaveLength(1);
    expect(feed.categories[0]).toMatchObject({
      id: "10",
      code: "SC",
      name: { en: "Single-Wall Glass Cups", zh: "单层玻璃杯" },
      description: { en: "English cups description", zh: "中文单层杯描述" },
      url: "https://www.example.com/products#collection-sc",
      imageUrl: "https://www.example.com/api/media/file/sc.png",
    });
    expect(feed.products).toHaveLength(1);
    expect(feed.products[0]).toMatchObject({
      id: "100",
      slug: "cup-a",
      name: { en: "Cup A", zh: "玻璃杯 A" },
      summary: { en: "Cup A summary", zh: "玻璃杯 A 中文介绍" },
      categoryCode: "SC",
      url: "https://www.example.com/products/cup-a",
      imageUrl: "https://www.example.com/api/media/file/cup-a.png",
    });

    const findCalls = mocks.find.mock.calls.map(([args]) => args);
    expect(findCalls).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          collection: "product-series",
          where: { visible: { equals: true } },
        }),
        expect.objectContaining({
          collection: "products",
          where: { published: { equals: true } },
        }),
      ]),
    );
  });

  it("includes public contact details and skips catalog queries when products are disabled", async () => {
    installPayloadMock();
    mocks.findGlobal.mockImplementation(async (args: { slug: string; locale?: string }) => {
      if (args.slug === "nomi-listing") {
        return { ...authorizedListingDoc, includeProducts: false, includeContact: true };
      }
      if (args.slug === "site-settings") {
        return args.locale === "zh" ? settingsZhRaw : settingsEnRaw;
      }
      return {};
    });

    const result = await loadNomiSiteListing({ generatedAt: "2026-12-19T00:00:00.000Z" });

    expect(result.status).toBe("ok");
    if (result.status !== "ok") return;
    expect(result.feed.site.contact).toEqual({
      email: "sales@example.com",
      phone: "+86 000 0000",
    });
    expect(result.feed.categories).toEqual([]);
    expect(result.feed.products).toEqual([]);
    expect(mocks.find).not.toHaveBeenCalled();
  });

  it("returns an error when authorized site data fails to load", async () => {
    installPayloadMock();
    mocks.find.mockRejectedValue(new Error("query failed"));
    await expect(loadNomiSiteListing()).resolves.toEqual({ status: "error" });
  });

  it("returns an error when no site URL can be resolved", async () => {
    installPayloadMock();
    mocks.findGlobal.mockImplementation(async (args: { slug: string }) => {
      if (args.slug === "nomi-listing") return { ...authorizedListingDoc, siteUrl: "" };
      return {};
    });
    await expect(loadNomiSiteListing()).resolves.toEqual({ status: "error" });
  });

  it("falls back to NEXT_PUBLIC_SERVER_URL and request origin for site links", async () => {
    installPayloadMock();
    mocks.findGlobal.mockImplementation(async (args: { slug: string; locale?: string }) => {
      if (args.slug === "nomi-listing") return { ...authorizedListingDoc, siteUrl: "" };
      if (args.slug === "site-settings") {
        return args.locale === "zh" ? settingsZhRaw : settingsEnRaw;
      }
      return {};
    });

    const fromEnv = await loadNomiSiteListing({
      envUrl: "https://env.example.com/",
      requestOrigin: "https://request.example.com",
    });
    expect(fromEnv.status).toBe("ok");
    if (fromEnv.status === "ok") expect(fromEnv.feed.site.url).toBe("https://env.example.com");

    const fromRequest = await loadNomiSiteListing({
      envUrl: "",
      requestOrigin: "https://request.example.com/",
    });
    expect(fromRequest.status).toBe("ok");
    if (fromRequest.status === "ok") expect(fromRequest.feed.site.url).toBe("https://request.example.com");
  });
});


describe("NOMI listing source data boundaries", () => {
  beforeEach(() => {
    mocks.getPayload.mockReset();
    mocks.findGlobal.mockReset();
    mocks.find.mockReset();
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("does not publish template dictionary facts when the company has not entered them", async () => {
    mocks.findGlobal.mockImplementation(async (args: { slug: string }) => {
      if (args.slug === "nomi-listing") return authorizedListingDoc;
      return { brand: {}, company: {} };
    });
    mocks.find.mockResolvedValue({ docs: [] });
    mocks.getPayload.mockResolvedValue({
      findGlobal: mocks.findGlobal,
      find: mocks.find,
    });

    const result = await loadNomiSiteListing({ generatedAt: "2026-12-19T00:00:00.000Z" });
    expect(result.status).toBe("ok");
    if (result.status !== "ok") return;
    expect(result.feed.site.nameZh).toBeUndefined();
    expect(result.feed.site.nameEn).toBeUndefined();
    expect(result.feed.site.summary).toBeUndefined();
    expect(result.feed.site.address).toBeUndefined();
    expect(result.feed.site.coreProducts).toBeUndefined();
    expect(result.feed.categories).toEqual([]);
    expect(result.feed.products).toEqual([]);
  });
  it("does not copy English company facts into missing Chinese fields", async () => {
    installPayloadMock();
    mocks.findGlobal.mockImplementation(async (args: { slug: string; locale?: string }) => {
      if (args.slug === "nomi-listing") return authorizedListingDoc;
      if (args.slug === "site-settings") {
        return args.locale === "zh" ? { brand: {}, company: {} } : settingsEnRaw;
      }
      return {};
    });

    const result = await loadNomiSiteListing();
    expect(result.status).toBe("ok");
    if (result.status !== "ok") return;
    expect(result.feed.site.nameZh).toBeUndefined();
    expect(result.feed.site.nameEn).toBe("ZHUCHENG XINTYIYUAN GLASS PRODUCTS CO., LTD");
    expect(result.feed.site.summary).toEqual({ en: "English site description" });
    expect(result.feed.site.address).toEqual({
      en: "Zhucheng City, Weifang, Shandong, China",
    });
  });

});
