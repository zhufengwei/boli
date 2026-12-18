import { getPayload } from "payload";
import config from "@payload-config";
import { CATALOG_COLLECTIONS } from "@/lib/catalog";
import { dictionaries, type Language } from "@/lib/i18n";

const COMPANY_NAME_ZH = "诸城市鑫亿源玻璃科技有限公司";
const COMPANY_NAME_EN = "ZHUCHENG XINTYIYUAN GLASS PRODUCTS CO., LTD";

function siteSettingsFor(lang: Language) {
  const t = dictionaries[lang];
  return {
    brand: {
      brandWordmark: t.brand.wordmark,
      brandSubline: t.brand.subline,
      siteTitle: t.meta.title,
      siteDescription: t.meta.description,
    },
    company: {
      companyNameZh: COMPANY_NAME_ZH,
      companyNameEn: COMPANY_NAME_EN,
      footerCompanyNameEn: t.footer.companyNameEn,
      companyAddress: t.contact.address,
      portName: t.contact.portValue,
      portRoute: t.markets.portNote,
      coreProducts: t.profile.facts[3]?.value ?? "",
      businessScope: t.profile.facts[4]?.value ?? "",
      cooperation: t.profile.facts[5]?.value ?? "",
      salesEmail: "",
      phone: "",
      whatsapp: "",
    },
    footer: {
      footerTagline: t.footer.tagline,
      footerVisualNote: t.footer.visualNote,
      footerComplianceNote: t.footer.complianceNote,
      footerRights: t.footer.rights,
    },
  };
}

function homepageFor(lang: Language) {
  const t = dictionaries[lang];
  return {
    hero: {
      kicker: t.hero.kicker,
      title: t.hero.title,
      body: t.hero.body,
      primaryCta: t.hero.primaryCta,
      secondaryCta: t.hero.secondaryCta,
      indexTitle: t.hero.indexTitle,
      visualAlt: t.hero.visualAria,
      visualCaption: t.hero.visualCaption,
      facts: t.hero.facts,
    },
    profile: {
      kicker: t.profile.kicker,
      title: t.profile.title,
      lead: t.profile.lead,
      body: t.profile.body,
      factsTitle: t.profile.factsTitle,
      nameNote: t.profile.nameNote,
      portNote: t.profile.portNote,
    },
    catalog: {
      kicker: t.catalog.kicker,
      title: t.catalog.title,
      body: t.catalog.body,
      note: t.catalog.note,
    },
    factory: {
      kicker: t.factory.kicker,
      title: t.factory.title,
      lead: t.factory.lead,
      visualAlt: t.factory.visualAria,
      visualCaption: t.factory.visualCaption,
      processTitle: t.factory.processTitle,
      capacityNote: t.factory.capacityNote,
      pillars: t.factory.pillars,
      process: t.factory.process,
      diagramSteps: t.factory.diagramSteps.map((label) => ({ label })),
    },
    quality: {
      kicker: t.quality.kicker,
      title: t.quality.title,
      lead: t.quality.lead,
      checkpointsTitle: t.quality.checkpointsTitle,
      noticeTitle: t.quality.noticeTitle,
      noticeTag: t.quality.noticeTag,
      noticeBody: t.quality.noticeBody,
      note: t.quality.note,
      checkpoints: t.quality.checkpoints,
    },
    markets: {
      kicker: t.markets.kicker,
      title: t.markets.title,
      lead: t.markets.lead,
      portLabel: t.markets.portLabel,
      routeCaption: t.markets.routeCaption,
      routeImageAlt: t.markets.routeImageAlt,
      regions: t.markets.regions,
    },
    contact: {
      kicker: t.contact.kicker,
      title: t.contact.title,
      lead: t.contact.lead,
      nameNote: t.contact.nameNote,
      formTitle: t.contact.formTitle,
      formNote: t.contact.formNote,
      emailPending: t.contact.emailPending,
      phonePending: t.contact.phonePending,
    },
  };
}

function seriesSeedFor(lang: Language) {
  const t = dictionaries[lang];
  return CATALOG_COLLECTIONS.map((collection, index) => {
    const copy = t.catalog.collections[collection.id];
    return {
      code: collection.prefix,
      sortOrder: (index + 1) * 10,
      visible: true,
      name: copy.name,
      description: copy.description,
      imageAlt: copy.imageAlt,
    };
  });
}

type SeedCheck = {
  brand?: { brandWordmark?: string };
  hero?: { title?: string };
};

type ExistingSeries = {
  id: number | string;
  code?: string | null;
};

async function main() {
  const payload = await getPayload({ config });
  const force = process.env.SEED_FORCE === "1";

  const existingSettings = (await payload.findGlobal({
    slug: "site-settings",
    locale: "en",
    depth: 0,
  })) as SeedCheck;
  const existingHomepage = (await payload.findGlobal({
    slug: "homepage",
    locale: "en",
    depth: 0,
  })) as SeedCheck;
  const existingSeriesResult = await payload.find({
    collection: "product-series",
    locale: "en",
    depth: 0,
    limit: 100,
    pagination: false,
  });
  const existingSeries = existingSeriesResult.docs as unknown as ExistingSeries[];
  const seriesByCode = new Map(
    existingSeries
      .filter((doc) => typeof doc.code === "string" && doc.code.trim())
      .map((doc) => [String(doc.code).trim().toUpperCase(), doc]),
  );

  const settingsExists = Boolean(existingSettings.brand?.brandWordmark);
  const homepageExists = Boolean(existingHomepage.hero?.title);
  const missingSeries = CATALOG_COLLECTIONS.filter(
    (collection) => !seriesByCode.has(collection.prefix.toUpperCase()),
  );

  if (!force && settingsExists && homepageExists && missingSeries.length === 0) {
    payload.logger.info("Site content already seeded; skipping. Set SEED_FORCE=1 to overwrite.");
    return;
  }

  for (const lang of ["en", "zh"] as Language[]) {
    if (force || !settingsExists) {
      await payload.updateGlobal({
        slug: "site-settings",
        locale: lang,
        data: siteSettingsFor(lang),
      });
    }
    if (force || !homepageExists) {
      await payload.updateGlobal({
        slug: "homepage",
        locale: lang,
        data: homepageFor(lang),
      });
    }
  }

  const englishSeries = seriesSeedFor("en");
  const chineseSeries = seriesSeedFor("zh");
  for (const en of englishSeries) {
    const existing = seriesByCode.get(en.code.toUpperCase());
    if (!force && existing) continue;
    const zh = chineseSeries.find((item) => item.code === en.code);
    if (existing) {
      await payload.update({
        collection: "product-series",
        id: existing.id,
        locale: "en",
        data: {
          code: en.code,
          name: en.name,
          description: en.description,
          imageAlt: en.imageAlt,
          sortOrder: en.sortOrder,
          visible: en.visible,
        },
      });
      if (zh) {
        await payload.update({
          collection: "product-series",
          id: existing.id,
          locale: "zh",
          data: {
            name: zh.name,
            description: zh.description,
            imageAlt: zh.imageAlt,
          },
        });
      }
    } else {
      const created = await payload.create({
        collection: "product-series",
        data: {
          code: en.code,
          name: en.name,
          description: en.description,
          imageAlt: en.imageAlt,
          sortOrder: en.sortOrder,
          visible: en.visible,
        },
      });
      if (zh) {
        await payload.update({
          collection: "product-series",
          id: created.id,
          locale: "zh",
          data: {
            name: zh.name,
            description: zh.description,
            imageAlt: zh.imageAlt,
          },
        });
      }
    }
  }

  payload.logger.info("Site content seeded from built-in defaults.");
}

await main();
