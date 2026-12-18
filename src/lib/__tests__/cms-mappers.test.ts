import { describe, expect, it } from "vitest";
import {
  extractSiteAssets,
  mapCmsProduct,
  mapHomepage,
  mapProductSeries,
  mapSiteSettings,
  mergeSeriesFallback,
} from "@/lib/cms-mappers";
import { dictionaries } from "@/lib/i18n";
import { mergeDictionary } from "@/lib/site-content";

describe("CMS content mappers", () => {
  it("maps site settings into nested dictionary overrides", () => {
    const override = mapSiteSettings(
      {
        brand: {
          brandWordmark: "CMS BRAND",
          brandSubline: "CMS subline",
          siteTitle: "CMS Title",
          siteDescription: "CMS Description",
        },
        company: {
          companyNameZh: "测试公司",
          companyNameEn: "TEST COMPANY",
          companyAddress: "CMS Address",
          portName: "CMS Port",
          portRoute: "CMS Route",
          coreProducts: "CMS Products",
          businessScope: "CMS Scope",
          cooperation: "CMS Cooperation",
          salesEmail: "sales@example.com",
          phone: "+1 555 0100",
          whatsapp: "+1 555 0199",
        },
        footer: {
          footerTagline: "Footer tagline",
          footerVisualNote: "Footer visual note",
          footerComplianceNote: "Footer compliance note",
          footerRights: "Copyright.",
        },
      },
      "en",
    );

    expect(override.brand?.wordmark).toBe("CMS BRAND");
    expect(override.brand?.subline).toBe("CMS subline");
    expect(override.meta?.title).toBe("CMS Title");
    expect(override.meta?.description).toBe("CMS Description");
    expect(override.contact?.address).toBe("CMS Address");
    expect(override.contact?.portValue).toBe("CMS Port");
    expect(override.contact?.email).toBe("sales@example.com");
    expect(override.contact?.phone).toBe("+1 555 0100");
    expect(override.contact?.whatsapp).toBe("+1 555 0199");
    expect(override.markets?.portValue).toBe("CMS Port");
    expect(override.markets?.portNote).toBe("CMS Route");
    expect(override.footer?.companyNameZh).toBe("测试公司");
    expect(override.footer?.companyNameEn).toBe("TEST COMPANY");
    expect(override.footer?.tagline).toBe("Footer tagline");
    expect(override.footer?.rights).toBe("Copyright.");
    expect(override.profile?.facts).toHaveLength(6);
    expect(override.profile?.facts?.[2].value).toBe("CMS Address");
  });

  it("maps homepage sections and arrays while ignoring empty values", () => {
    const override = mapHomepage({
      hero: {
        kicker: "Hero kicker",
        title: "Hero title",
        body: "Hero body",
        primaryCta: "Primary",
        secondaryCta: "Secondary",
        indexTitle: "Index",
        visualAlt: "Hero alt",
        visualCaption: "Hero caption",
        facts: [
          { value: "4", label: "collections" },
          { value: "", label: "empty" },
        ],
      },
      profile: { title: "Profile title", nameNote: "" },
      catalog: { title: "Catalog title" },
      factory: {
        title: "Factory title",
        pillars: [{ title: "Pillar", body: "Pillar body" }],
        process: [{ step: "01", title: "Step", body: "Step body" }],
        diagramSteps: [{ label: "Form" }, { label: "Pack" }],
      },
      quality: {
        title: "Quality title",
        checkpoints: [{ title: "Check", body: "Check body" }],
      },
      markets: {
        portLabel: "Port label",
        routeImageAlt: "Route alt",
        regions: [{ name: "Region", detail: "Region detail" }],
      },
      contact: {
        title: "Contact title",
        emailPending: "Email pending",
        phonePending: "Phone pending",
      },
    });

    expect(override.hero?.title).toBe("Hero title");
    expect(override.hero?.visualAria).toBe("Hero alt");
    expect(override.hero?.facts).toEqual([{ value: "4", label: "collections" }]);
    expect(override.profile?.title).toBe("Profile title");
    expect(override.profile?.nameNote).toBeUndefined();
    expect(override.catalog?.title).toBe("Catalog title");
    expect(override.catalog?.collections).toBeUndefined();
    expect(override.factory?.pillars).toEqual([{ title: "Pillar", body: "Pillar body" }]);
    expect(override.factory?.diagramSteps).toEqual(["Form", "Pack"]);
    expect(override.quality?.checkpoints).toEqual([{ title: "Check", body: "Check body" }]);
    expect(override.markets?.routeImageAlt).toBe("Route alt");
    expect(override.contact?.emailPending).toBe("Email pending");
  });

  it("maps standalone product series documents including newly added and hidden series", () => {
    const items = mapProductSeries(
      [
        {
          code: "sc",
          name: "CMS Cups",
          description: "CMS cups description",
          imageAlt: "CMS cups alt",
          image: { id: 3, filename: "sc.webp" },
        },
        {
          code: "new-1",
          name: "New Series",
          description: "New series description",
          visible: true,
          image: { id: 6, filename: "new series.webp" },
        },
        { code: "DC", description: "" },
        { code: "HIDDEN", name: "Hidden series", visible: false },
      ],
      "en",
    );

    expect(items).toHaveLength(3);
    expect(items[0]).toMatchObject({
      id: "sc",
      code: "SC",
      name: "CMS Cups",
      description: "CMS cups description",
      imageAlt: "CMS cups alt",
      image: { url: "/api/media/file/sc.webp" },
    });
    expect(items[1]).toMatchObject({
      id: "new-1",
      code: "NEW-1",
      name: "New Series",
      description: "New series description",
      image: { url: "/api/media/file/new%20series.webp" },
    });
    expect(items[2]).toMatchObject({
      id: "dc",
      code: "DC",
      name: dictionaries.en.catalog.collections.dc.name,
      description: dictionaries.en.catalog.collections.dc.description,
    });
    expect(items[2].image).toBeUndefined();
  });

  it("uses the alternate locale when a new series lacks a translation", () => {
    const en = mapProductSeries(
      [{ code: "NB-1", name: "New Bottles", description: "English description" }],
      "en",
    );
    const zh = mapProductSeries([{ code: "NB-1" }], "zh");
    const merged = mergeSeriesFallback(zh, en);

    expect(merged[0]).toMatchObject({
      id: "nb-1",
      name: "New Bottles",
      description: "English description",
    });
  });

  it("normalizes legacy baked-in collection and model counts to dynamic placeholders", () => {
    const en = mapHomepage({
      hero: {
        primaryCta: "Explore 78 models",
        facts: [
          { value: "4", label: "product collections" },
          { value: "78", label: "catalog models" },
          { value: "Est. 2020", label: "Founded" },
        ],
      },
      catalog: { title: "Four collections. 78 catalog models." },
    });
    expect(en.hero?.primaryCta).toBe("Explore {modelCount} models");
    expect(en.hero?.facts).toEqual([
      { value: "{seriesCount}", label: "product collections" },
      { value: "{modelCount}", label: "catalog models" },
      { value: "Est. 2020", label: "Founded" },
    ]);
    expect(en.catalog?.title).toBe("{seriesCount} collections. {modelCount} catalog models.");

    const zh = mapHomepage({
      hero: {
        primaryCta: "查看 78 个型号",
        facts: [{ value: "4", label: "大产品系列" }],
      },
      catalog: { title: "四大系列，78 个目录型号。" },
    });
    expect(zh.hero?.primaryCta).toBe("查看 {modelCount} 个型号");
    expect(zh.hero?.facts).toEqual([{ value: "{seriesCount}", label: "大产品系列" }]);
    expect(zh.catalog?.title).toBe("{seriesCount} 大系列，{modelCount} 个目录型号。");
  });

  it("maps CMS products with series, styles, hero image, gallery and specifications", () => {
    const product = mapCmsProduct({
      id: 2,
      name: "KBS-1",
      slug: "kbs-1",
      featured: true,
      summary: "Product summary",
      series: { id: 7, code: "NEW", name: "New Series" },
      heroImage: { id: 6, filename: "hero.png", url: "/api/media/file/hero.png", alt: "Hero alt" },
      styles: [
        {
          name: "Clear",
          code: "KBS-1-A",
          description: "Clear glass style",
          image: { id: 8, filename: "clear.png", alt: "Clear style" },
        },
        { name: "Amber", code: "KBS-1-B" },
        { name: "" },
      ],
      gallery: [
        { image: { id: 1, filename: "gallery.webp" }, alt: "Gallery alt" },
        { image: null },
      ],
      material: "High-borosilicate glass",
      capacity: "500 ml",
      dimensions: "80 mm",
      weight: "200 g",
      customization: "OEM/ODM",
      moq: "Confirmed on inquiry",
    });

    expect(product).toEqual({
      id: "2",
      name: "KBS-1",
      slug: "kbs-1",
      featured: true,
      summary: "Product summary",
      seriesName: "New Series",
      seriesId: "7",
      heroImage: {
        url: "/api/media/file/hero.png",
        alt: "Hero alt",
      },
      gallery: [
        {
          image: { url: "/api/media/file/gallery.webp" },
          alt: "Gallery alt",
        },
      ],
      styles: [
        {
          name: "Clear",
          code: "KBS-1-A",
          description: "Clear glass style",
          image: { url: "/api/media/file/clear.png", alt: "Clear style" },
        },
        { name: "Amber", code: "KBS-1-B" },
      ],
      material: "High-borosilicate glass",
      capacity: "500 ml",
      dimensions: "80 mm",
      weight: "200 g",
      customization: "OEM/ODM",
      moq: "Confirmed on inquiry",
    });
    expect(mapCmsProduct({ name: "Missing slug" })).toBeUndefined();
    const styleFallback = mapCmsProduct({
      id: 3,
      name: "Style Fallback",
      slug: "style-fallback",
      series: { id: 9, name: "Series" },
      styles: [{ name: "Only Style", image: { filename: "style.png", alt: "Style image" } }],
    });
    expect(styleFallback?.heroImage).toEqual({
      url: "/api/media/file/style.png",
      alt: "Style image",
    });
  });

  it("extracts uploaded image assets with local media paths", () => {
    const assets = extractSiteAssets(
      {
        brand: { logo: { id: 1, filename: "logo.png", url: "http://localhost:3000/api/media/file/logo.png" } },
      },
      {
        hero: {
          image: { id: 2, filename: "hero.webp", url: "/api/media/file/hero.webp", width: 1152, height: 864 },
          slides: [
            {
              id: 11,
              image: { id: 6, filename: "slide 1.webp" },
              alt: "Slide alt",
              caption: "Slide caption",
            },
            { id: 12, image: null },
          ],
        },
        factory: { image: { id: 4, filename: "factory.jpg" } },
        markets: { routeImage: { id: 5, filename: "route map.jpg" } },
      },
    );

    expect(assets.logo?.url).toBe("/api/media/file/logo.png");
    expect(assets.hero).toEqual({
      url: "/api/media/file/hero.webp",
      width: 1152,
      height: 864,
    });
    expect(assets.heroSlides).toEqual([
      {
        id: "11",
        image: { url: "/api/media/file/slide%201.webp" },
        alt: "Slide alt",
        caption: "Slide caption",
      },
    ]);
    expect(assets.factory?.url).toBe("/api/media/file/factory.jpg");
    expect(assets.route?.url).toBe("/api/media/file/route%20map.jpg");
  });

  it("merges overrides over defaults and keeps fallbacks for empty values", () => {
    const merged = mergeDictionary(dictionaries.en, {
      hero: { title: "CMS title", body: "" },
      factory: { diagramSteps: ["A", "B"] },
    });

    expect(merged.hero.title).toBe("CMS title");
    expect(merged.hero.body).toBe(dictionaries.en.hero.body);
    expect(merged.factory.diagramSteps).toEqual(["A", "B"]);
    expect(merged.hero.kicker).toBe(dictionaries.en.hero.kicker);
  });
});
