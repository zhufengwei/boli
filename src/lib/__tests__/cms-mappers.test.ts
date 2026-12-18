import { describe, expect, it } from "vitest";
import { extractSiteAssets, mapHomepage, mapSiteSettings } from "@/lib/cms-mappers";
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
      collectionSc: {
        name: "CMS Cups",
        description: "CMS cups description",
        imageAlt: "CMS cups alt",
      },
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
    expect(override.catalog?.collections?.sc?.name).toBe("CMS Cups");
    expect(override.catalog?.collections?.sc?.imageAlt).toBe("CMS cups alt");
    expect(override.factory?.pillars).toEqual([{ title: "Pillar", body: "Pillar body" }]);
    expect(override.factory?.diagramSteps).toEqual(["Form", "Pack"]);
    expect(override.quality?.checkpoints).toEqual([{ title: "Check", body: "Check body" }]);
    expect(override.markets?.routeImageAlt).toBe("Route alt");
    expect(override.contact?.emailPending).toBe("Email pending");
  });

  it("extracts uploaded image assets with local media paths", () => {
    const assets = extractSiteAssets(
      {
        brand: { logo: { id: 1, filename: "logo.png", url: "http://localhost:3000/api/media/file/logo.png" } },
      },
      {
        hero: { image: { id: 2, filename: "hero.webp", url: "/api/media/file/hero.webp", width: 1152, height: 864 } },
        collectionSc: { image: { id: 3, filename: "sc.webp" } },
        collectionWk: { image: null },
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
    expect(assets.collections?.sc?.url).toBe("/api/media/file/sc.webp");
    expect(assets.collections?.wk).toBeUndefined();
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
