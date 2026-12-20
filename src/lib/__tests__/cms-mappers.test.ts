import { describe, expect, it } from "vitest";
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
          image: { id: 3, public: true, filename: "sc.webp" },
        },
        {
          code: "new-1",
          name: "New Series",
          description: "New series description",
          visible: true,
          image: { id: 6, public: true, filename: "new series.webp" },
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
      image: { url: "/api/media/file/sc.webp", public: true },
    });
    expect(items[1]).toMatchObject({
      id: "new-1",
      code: "NEW-1",
      name: "New Series",
      description: "New series description",
      image: { url: "/api/media/file/new%20series.webp", public: true },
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

  it("does not expose private uploaded images or factory documents in public page data", () => {
    const product = mapCmsProduct({
      id: 99,
      name: "Private asset test",
      slug: "private-asset-test",
      heroImage: {
        id: 91,
        public: false,
        filename: "internal-workshop.jpg",
        url: "/api/media/file/internal-workshop.jpg",
      },
    });
    expect(product?.heroImage).toBeUndefined();

    const factory = mapFactoryPage({
      gallery: [
        {
          id: 94,
          visible: true,
          title: "Internal workshop photo",
          imageSource: "upload",
          imageUpload: {
            id: 95,
            public: false,
            filename: "internal-workshop.jpg",
            url: "/api/media/file/internal-workshop.jpg",
          },
          imageExternalUrl: "https://private.example.com/internal-workshop.jpg",
        },
      ],
    });
    expect(factory).toEqual({});

    const compliance = mapSharedCompliance({
      certifications: [
        {
          id: 92,
          visible: true,
          title: "Internal audit copy",
          fileSource: "upload",
          fileUpload: {
            id: 93,
            public: false,
            filename: "internal-audit.pdf",
            url: "/api/factory-files/file/internal-audit.pdf",
            mimeType: "application/pdf",
          },
          fileExternalUrl: "https://private.example.com/internal-audit.pdf",
        },
      ],
    });
    expect(compliance.certifications).toBeUndefined();
  });

  it("maps CMS products with series, styles, hero image, gallery and specifications", () => {
    const product = mapCmsProduct({
      id: 2,
      name: "KBS-1",
      slug: "kbs-1",
      featured: true,
      summary: "Product summary",
      series: { id: 7, code: "NEW", name: "New Series" },
      heroImage: { id: 6, public: true, filename: "hero.png", url: "/api/media/file/hero.png", alt: "Hero alt" },
      styles: [
        {
          name: "Clear",
          code: "KBS-1-A",
          description: "Clear glass style",
          image: { id: 8, public: true, filename: "clear.png", alt: "Clear style" },
        },
        { name: "Amber", code: "KBS-1-B" },
        { name: "" },
      ],
      gallery: [
        { image: { id: 1, public: true, filename: "gallery.webp" }, alt: "Gallery alt" },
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
        public: true,
        alt: "Hero alt",
      },
      gallery: [
        {
          image: { url: "/api/media/file/gallery.webp", public: true },
          alt: "Gallery alt",
        },
      ],
      styles: [
        {
          name: "Clear",
          code: "KBS-1-A",
          description: "Clear glass style",
          image: { url: "/api/media/file/clear.png", alt: "Clear style", public: true },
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
      styles: [{ name: "Only Style", image: { public: true, filename: "style.png", alt: "Style image" } }],
    });
    expect(styleFallback?.heroImage).toEqual({
      url: "/api/media/file/style.png",
      alt: "Style image",
      public: true,
    });
  });

  it("extracts uploaded image assets with local media paths", () => {
    const assets = extractSiteAssets(
      {
        brand: { logo: { id: 1, public: true, filename: "logo.png", url: "http://localhost:3000/api/media/file/logo.png" } },
      },
      {
        hero: {
          image: { id: 2, public: true, filename: "hero.webp", url: "/api/media/file/hero.webp", width: 1152, height: 864 },
          slides: [
            {
              id: 11,
              image: { id: 6, public: true, filename: "slide 1.webp" },
              alt: "Slide alt",
              caption: "Slide caption",
            },
            { id: 12, image: null },
          ],
        },
        factory: { image: { id: 4, public: true, filename: "factory.jpg" } },
        markets: { routeImage: { id: 5, public: true, filename: "route map.jpg" } },
      },
    );

    expect(assets.logo?.url).toBe("/api/media/file/logo.png");
    expect(assets.hero).toEqual({
      url: "/api/media/file/hero.webp",
      width: 1152,
      public: true,
      height: 864,
    });
    expect(assets.heroSlides).toEqual([
      {
        id: "11",
        image: { url: "/api/media/file/slide%201.webp", public: true },
        alt: "Slide alt",
        caption: "Slide caption",
      },
    ]);
    expect(assets.factory?.url).toBe("/api/media/file/factory.jpg");
    expect(assets.route?.url).toBe("/api/media/file/route%20map.jpg");
  });

  it("maps factory page uploads, external links, reports with thumbnails and audit PDFs", () => {
    const shared = mapSharedCompliance({
      certifications: [
        {
          id: 6,
          visible: true,
          title: "ISO 9001:2015",
          issuer: "SGS",
          certificateNumber: "ISO-001",
          thumbnailSource: "upload",
          thumbnailUpload: { id: 10, public: true, url: "/api/media/file/cert.jpg", alt: "ISO certificate" },
          fileSource: "upload",
          fileUpload: {
            id: 11,
            public: true,
            url: "/api/factory-files/file/iso9001.pdf",
            filename: "iso9001.pdf",
            mimeType: "application/pdf",
          },
        },
      ],
      reports: [
        {
          id: 7,
          visible: true,
          title: "LFGB report",
          reportType: "LFGB",
          reportNumber: "R-001",
          lab: "TUV",
          productModel: "KBS-1",
          thumbnailSource: "external",
          thumbnailExternalUrl: "https://cdn.example.com/lfgb-thumb.jpg",
          fileSource: "external",
          fileExternalUrl: "https://reports.example.com/lfgb.pdf",
        },
      ],
      audits: [
        {
          id: 8,
          visible: true,
          title: "Factory audit",
          auditType: "BSCI",
          auditor: "TUV Rheinland",
          auditedAt: "2026-10",
          result: "B",
          fileSource: "upload",
          fileUpload: { id: 12, public: true, filename: "audit report.pdf", mimeType: "application/pdf" },
        },
      ],
      exportStandards: [
        {
          id: 13,
          visible: true,
          market: "EU",
          standard: "LFGB",
          requirement: "Food-contact compliance",
          documents: "Test report",
          fileSource: "external",
          fileExternalUrl: "https://docs.example.com/lfgb.pdf",
        },
        { id: 14, visible: true, standard: "US FDA", market: "US" },
      ],
    });

    const override = mapFactoryPage({
      hero: {
        kicker: "Factory",
        title: "Factory title",
        heroFacts: [
          { label: "Location", value: "Zhucheng" },
          { label: "", value: "ignored" },
        ],
      },
      modules: {
        videos: { title: "Video module title", note: "Video module note" },
        overview: {
          body: "Overview body",
          facts: [{ label: "Business scope", value: "R&D, production, sales" }],
        },
        capacity: {
          title: "Capacity title",
          empty: "Capacity pending copy",
        },
        cooperation: {
          items: [{ title: "OEM/ODM", body: "Custom manufacturing" }],
          oemCta: "OEM CTA",
        },
      },
      videos: [
        {
          id: 1,
          visible: true,
          title: "Workshop tour",
          description: "Line walkthrough",
          location: "Zhucheng",
          recordedAt: "2026-12",
          fileSource: "external",
          fileExternalUrl: "https://www.youtube.com/watch?v=abc123",
          posterSource: "upload",
          posterUpload: { id: 9, public: true, url: "/api/media/file/poster.jpg", width: 1280, height: 720 },
        },
        {
          id: 2,
          visible: true,
          title: "Uploaded clip",
          fileSource: "upload",
          fileUpload: {
            id: 3,
            public: true,
            url: "/api/factory-files/file/tour.mp4",
            filename: "tour.mp4",
            mimeType: "video/mp4",
          },
        },
        { id: 3, visible: false, title: "Hidden video", fileSource: "external", fileExternalUrl: "https://example.com/h.mp4" },
      ],
      gallery: [
        {
          id: 4,
          visible: true,
          title: "Workshop photo",
          imageSource: "external",
          imageExternalUrl: "https://cdn.example.com/workshop.jpg",
          description: "Real photo",
          location: "Workshop",
          takenAt: "2026-11",
        },
        { id: 5, visible: true, title: "Missing image", imageSource: "upload" },
      ],
      equipmentList: [
        {
          id: 15,
          visible: true,
          name: "Glass forming line",
          brand: "Brand X",
          model: "Model 1",
          imageSource: "upload",
          imageUpload: { id: 16, public: true, url: "/api/media/file/line.jpg" },
        },
      ],
      productionTypes: [
        {
          id: 20,
          visible: true,
          name: "Hand-blown glassware",
          description: "Mouth-blown range",
          capacityValue: "12,000",
          capacityUnit: "pieces",
          capacityPeriod: "day",
          capacityBasis: "Two shifts",
          orderTypes: ["regular", "oemOdm", "bogus"],
          moq: "1,000",
          trialSupport: "supported",
          leadTime: "25 days",
          orderStatus: "tight",
          statusUpdatedAt: "2026-12-18",
          orderNote: "Peak season",
        },
        { id: 21, visible: false, name: "Hidden type", capacityValue: "9,000" },
        { id: 22, visible: true, name: "  " },
        {
          id: 23,
          visible: true,
          name: "Pressed glassware",
          capacityPeriod: "invalid",
          orderStatus: "invalid",
          trialSupport: "invalid",
          orderTypes: ["unknown"],
        },
      ],
    });

    const page = override.factoryPage;
    expect(page?.title).toBe("Factory title");
    expect(page?.kicker).toBe("Factory");
    expect(page?.heroFacts).toEqual([{ label: "Location", value: "Zhucheng" }]);
    expect(page?.modules?.videos?.title).toBe("Video module title");
    expect(page?.modules?.overview?.facts).toEqual([
      { label: "Business scope", value: "R&D, production, sales" },
    ]);
    expect(page?.modules?.capacity?.title).toBe("Capacity title");
    expect(page?.modules?.capacity?.empty).toBe("Capacity pending copy");
    expect(page?.modules?.cooperation?.oemCta).toBe("OEM CTA");

    expect(page?.productionTypes).toEqual([
      {
        id: "20",
        name: "Hand-blown glassware",
        description: "Mouth-blown range",
        capacityValue: "12,000",
        capacityUnit: "pieces",
        capacityPeriod: "day",
        capacityBasis: "Two shifts",
        orderTypes: ["regular", "oemOdm"],
        moq: "1,000",
        trialSupport: "supported",
        leadTime: "25 days",
        orderStatus: "tight",
        statusUpdatedAt: "2026-12-18",
        orderNote: "Peak season",
      },
      { id: "23", name: "Pressed glassware" },
    ]);

    expect(page?.videos).toHaveLength(2);
    expect(page?.videos?.[0]).toMatchObject({
      title: "Workshop tour",
      url: "https://www.youtube.com/watch?v=abc123",
      embedUrl: "https://www.youtube.com/embed/abc123",
      poster: { url: "/api/media/file/poster.jpg" },
    });
    expect(page?.videos?.[1]).toMatchObject({
      title: "Uploaded clip",
      url: "/api/factory-files/file/tour.mp4",
    });
    expect(page?.videos?.[1].embedUrl).toBeUndefined();

    expect(page?.gallery).toHaveLength(1);
    expect(page?.gallery?.[0].image.url).toBe("https://cdn.example.com/workshop.jpg");

    expect(shared.certifications?.[0].thumbnail?.url).toBe("/api/media/file/cert.jpg");
    expect(shared.certifications?.[0].file).toEqual({
      url: "/api/factory-files/file/iso9001.pdf",
      filename: "iso9001.pdf",
      mimeType: "application/pdf",
    });

    expect(shared.reports?.[0].thumbnail?.url).toBe("https://cdn.example.com/lfgb-thumb.jpg");
    expect(shared.reports?.[0].file?.url).toBe("https://reports.example.com/lfgb.pdf");
    expect(shared.reports?.[0].productModel).toBe("KBS-1");

    expect(shared.audits?.[0].file).toEqual({
      url: "/api/factory-files/file/audit%20report.pdf",
      filename: "audit report.pdf",
      mimeType: "application/pdf",
    });

    expect(shared.exportStandards).toHaveLength(2);
    expect(shared.exportStandards?.[0].file?.url).toBe("https://docs.example.com/lfgb.pdf");
    expect(shared.exportStandards?.[1].file).toBeUndefined();

    expect(page?.equipmentList?.[0].image?.url).toBe("/api/media/file/line.jpg");
  });

  it("maps quality page content, process steps, inspection items, lab data and FAQs", () => {
    const override = mapQualityPage({
      hero: {
        kicker: "Quality",
        title: "Quality title",
        lead: "Quality lead",
        heroTitle: "Glance",
        statusLabel: "Note",
        statusValue: "Model by model",
        heroFacts: [
          { label: "Basis", value: "Approved sample" },
          { label: "", value: "ignored" },
        ],
      },
      approachItems: [{ title: "Glass material", body: "Confirmed per order", status: "pending" }],
      processSteps: [
        {
          step: "01",
          title: "Incoming material",
          body: "Checked",
          inspectionPoints: "Material grade",
          method: "Certificate review",
          record: "Incoming record",
        },
        { title: "Final inspection", body: "Checked against sample" },
        { step: "03", title: "", body: "missing title" },
      ],
      inspectionItems: [
        { item: "Dimensions", method: "Caliper", criteria: "Per drawing", record: "Inspection sheet" },
        { item: "Appearance" },
        { item: "" },
      ],
      labPhotos: [
        {
          id: 5,
          visible: true,
          title: "Lab photo",
          imageSource: "upload",
          imageUpload: { public: true, url: "/api/media/file/lab.jpg", public: true },
          description: "Lab",
          location: "Zhucheng",
          takenAt: "2026-12",
        },
        {
          id: 6,
          visible: false,
          title: "Hidden",
          imageSource: "external",
          imageExternalUrl: "https://example.com/h.jpg",
        },
      ],
      labEquipment: [
        {
          id: 7,
          visible: true,
          name: "Thickness gauge",
          brand: "Test brand",
          model: "TM-1",
          purpose: "Wall thickness",
          imageSource: "external",
          imageExternalUrl: "https://example.com/gauge.jpg",
        },
        { id: 8, visible: true, name: "" },
      ],
      traceabilityItems: [{ title: "Traceability", body: "Pending factory", status: "pending" }],
      faqs: [
        { question: "All certified?", answer: "No." },
        { question: "", answer: "ignored" },
      ],
      modules: {
        approach: { title: "Approach title", note: "Approach note" },
        process: { title: "Process title", lead: "Process lead" },
        inspection: { title: "Inspection title", empty: "No items" },
        lab: { title: "Lab title", empty: "No lab photos" },
        reports: { title: "Reports title", note: "Model specific" },
        faq: { title: "FAQ title", ctaLabel: "Contact us" },
      },
    });

    const page = override.qualityPage;
    expect(page?.title).toBe("Quality title");
    expect(page?.heroFacts).toEqual([{ label: "Basis", value: "Approved sample" }]);
    expect(page?.approachItems).toEqual([
      { title: "Glass material", body: "Confirmed per order", status: "pending" },
    ]);
    expect(page?.processSteps).toEqual([
      {
        step: "01",
        title: "Incoming material",
        body: "Checked",
        inspectionPoints: "Material grade",
        method: "Certificate review",
        record: "Incoming record",
      },
      { step: "02", title: "Final inspection", body: "Checked against sample" },
    ]);
    expect(page?.inspectionItems).toEqual([
      { id: "1", item: "Dimensions", method: "Caliper", criteria: "Per drawing", record: "Inspection sheet" },
      { id: "2", item: "Appearance" },
    ]);
    expect(page?.labPhotos).toEqual([
      {
        id: "5",
        title: "Lab photo",
        image: { url: "/api/media/file/lab.jpg", public: true },
        description: "Lab",
        location: "Zhucheng",
        takenAt: "2026-12",
      },
    ]);
    expect(page?.labEquipment).toEqual([
      {
        id: "7",
        name: "Thickness gauge",
        brand: "Test brand",
        model: "TM-1",
        purpose: "Wall thickness",
        image: { url: "https://example.com/gauge.jpg" },
      },
    ]);
    expect(page?.traceabilityItems).toEqual([
      { title: "Traceability", body: "Pending factory", status: "pending" },
    ]);
    expect(page?.faqs).toEqual([{ id: "1", question: "All certified?", answer: "No." }]);
    expect(page?.modules?.approach).toEqual({ title: "Approach title", note: "Approach note" });
    expect(page?.modules?.process).toEqual({ title: "Process title", lead: "Process lead" });
    expect(page?.modules?.inspection).toEqual({ title: "Inspection title", empty: "No items" });
    expect(page?.modules?.lab).toEqual({ title: "Lab title", empty: "No lab photos" });
    expect(page?.modules?.reports).toEqual({ title: "Reports title", note: "Model specific" });
    expect(page?.modules?.faq).toEqual({ title: "FAQ title", ctaLabel: "Contact us" });
  });

  it("maps about page content, timeline, culture, markets and explore entries", () => {
    const override = mapAboutPage({
      hero: {
        kicker: "About us",
        title: "About title",
        lead: "About lead",
        heroTitle: "At a glance",
        statusLabel: "Naming note",
        statusValue: "English name provisional",
        heroFacts: [
          { label: "Location", value: "Zhucheng" },
          { label: "", value: "ignored" },
        ],
      },
      overviewParagraphs: [
        { id: 10, text: "First paragraph." },
        { text: "Second paragraph." },
        { text: "  " },
      ],
      overviewFacts: [
        { label: "Core products", value: "Glassware" },
        { label: "Empty value", value: "" },
      ],
      nameNote: "Provisional name",
      businessItems: [
        {
          id: 11,
          title: "Household glassware",
          body: "Cups and jars",
          linkLabel: "View products",
          linkHref: "/products",
        },
        {
          id: 12,
          title: "External link item",
          body: "External body",
          linkLabel: "Visit",
          linkHref: "https://example.com/oem",
        },
        {
          id: 13,
          title: "Unsafe link item",
          body: "Unsafe body",
          linkLabel: "Bad link",
          linkHref: "javascript:alert(1)",
        },
        { id: 14, title: "", body: "Missing title" },
      ],
      strengthItems: [{ title: "Strength", body: "Strength body", status: "pending" }],
      milestones: [
        { id: 20, period: "2020", title: "Milestone", body: "Milestone body", status: "Confirmed" },
        { id: 21, title: "", body: "Missing title" },
      ],
      cultureItems: [
        { id: 30, label: "Mission", title: "Mission title", body: "Mission body" },
        { id: 31, title: "", body: "Missing title" },
      ],
      markets: [
        { id: 40, name: "Europe", detail: "Europe detail" },
        { id: 41, name: "Missing detail" },
      ],
      portNote: "Via Qingdao Port",
      exploreItems: [
        { id: 50, pageKey: "factory", title: "Factory", body: "Factory body", linkLabel: "Open" },
        { id: 51, pageKey: "quality", title: "Quality", body: "Quality body" },
        { id: 52, pageKey: "unknown", title: "Invalid", body: "Ignored" },
      ],
      modules: {
        overview: { title: "Overview title", note: "Overview note" },
        business: { title: "Business title" },
        strengths: { title: "Strengths title" },
        history: { title: "History title", empty: "No milestones" },
        culture: { title: "Culture title", empty: "No culture" },
        certifications: {
          title: "Certifications title",
          download: "Download PDF",
          ctaLabel: "Go to quality",
        },
        markets: { title: "Markets title" },
        explore: { title: "Explore title", ctaLabel: "Open page" },
        contact: { title: "Contact title", ctaLabel: "Send", oemCtaLabel: "OEM" },
      },
    });

    const page = override.aboutPage;
    expect(page?.title).toBe("About title");
    expect(page?.kicker).toBe("About us");
    expect(page?.heroTitle).toBe("At a glance");
    expect(page?.statusLabel).toBe("Naming note");
    expect(page?.statusValue).toBe("English name provisional");
    expect(page?.heroFacts).toEqual([{ label: "Location", value: "Zhucheng" }]);
    expect(page?.overviewParagraphs).toEqual([
      { id: "10", text: "First paragraph." },
      { id: "2", text: "Second paragraph." },
    ]);
    expect(page?.overviewFacts).toEqual([{ label: "Core products", value: "Glassware" }]);
    expect(page?.nameNote).toBe("Provisional name");
    expect(page?.businessItems).toEqual([
      {
        id: "11",
        title: "Household glassware",
        body: "Cups and jars",
        linkLabel: "View products",
        linkHref: "/products",
      },
      {
        id: "12",
        title: "External link item",
        body: "External body",
        linkLabel: "Visit",
        linkHref: "https://example.com/oem",
      },
      {
        id: "13",
        title: "Unsafe link item",
        body: "Unsafe body",
        linkLabel: "Bad link",
      },
    ]);
    expect(page?.strengthItems).toEqual([
      { title: "Strength", body: "Strength body", status: "pending" },
    ]);
    expect(page?.milestones).toEqual([
      { id: "20", period: "2020", title: "Milestone", body: "Milestone body", status: "Confirmed" },
    ]);
    expect(page?.cultureItems).toEqual([
      { id: "30", label: "Mission", title: "Mission title", body: "Mission body" },
    ]);
    expect(page?.markets).toEqual([{ id: "40", name: "Europe", detail: "Europe detail" }]);
    expect(page?.portNote).toBe("Via Qingdao Port");
    expect(page?.exploreItems).toEqual([
      { id: "50", pageKey: "factory", title: "Factory", body: "Factory body", linkLabel: "Open" },
      { id: "51", pageKey: "quality", title: "Quality", body: "Quality body" },
    ]);
    expect(page?.modules?.overview).toEqual({ title: "Overview title", note: "Overview note" });
    expect(page?.modules?.history).toEqual({ title: "History title", empty: "No milestones" });
    expect(page?.modules?.certifications).toEqual({
      title: "Certifications title",
      download: "Download PDF",
      ctaLabel: "Go to quality",
    });
    expect(page?.modules?.explore).toEqual({ title: "Explore title", ctaLabel: "Open page" });
    expect(page?.modules?.contact).toEqual({
      title: "Contact title",
      ctaLabel: "Send",
      oemCtaLabel: "OEM",
    });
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
