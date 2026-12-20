import { dictionaries, type Language } from "./i18n";

export type SeedData = Record<string, unknown>;

function textFields(source: object, keys: readonly string[]): SeedData {
  const row = source as Record<string, unknown>;
  const data: SeedData = {};
  for (const key of keys) {
    const value = row[key];
    if (typeof value === "string" && value.trim()) data[key] = value;
  }
  return data;
}

function labelValueRows(rows: readonly { label?: string; value?: string }[]): SeedData[] {
  return rows.flatMap((row) => {
    const label = row.label?.trim();
    const value = row.value?.trim();
    return label && value ? [{ label, value }] : [];
  });
}

/**
 * Convert the built-in factory page dictionary into the shape stored by the
 * factory-page global, so editors see the same copy on the front end and in
 * the admin form.
 */
export function factoryPageDefaults(lang: Language): SeedData {
  const t = dictionaries[lang].factoryPage;
  const m = t.modules;
  return {
    hero: {
      ...textFields(t, ["kicker", "title", "lead", "statusLabel", "statusValue", "heroTitle"]),
      heroFacts: labelValueRows(t.heroFacts),
    },
    modules: {
      overview: {
        ...textFields(m.overview, ["title", "lead", "body", "note"]),
        facts: labelValueRows(m.overview.facts),
      },
      videos: textFields(m.videos, ["title", "lead", "empty", "note"]),
      environment: textFields(m.environment, ["title", "lead", "note"]),
      certifications: textFields(m.certifications, ["title", "lead", "empty", "note"]),
      reports: textFields(m.reports, ["title", "lead", "empty", "note"]),
      exportStandards: textFields(m.exportStandards, ["title", "lead", "empty", "note"]),
      audits: textFields(m.audits, ["title", "lead", "empty", "note"]),
      equipment: textFields(m.equipment, ["title", "lead", "note"]),
      process: {
        ...textFields(m.process, ["title", "lead", "note"]),
        steps: m.process.steps.map((step) => textFields(step, ["step", "title", "body"])),
      },
      capacity: textFields(m.capacity, ["title", "lead", "empty", "note"]),
      rnd: {
        ...textFields(m.rnd, ["title", "lead", "note"]),
        items: m.rnd.items.map((item) => textFields(item, ["title", "body", "status"])),
      },
      warehouse: {
        ...textFields(m.warehouse, ["title", "lead", "note"]),
        items: m.warehouse.items.map((item) => textFields(item, ["title", "body", "status"])),
      },
      cooperation: {
        ...textFields(m.cooperation, ["title", "lead", "note", "oemCta", "contactCta"]),
        items: m.cooperation.items.map((item) => textFields(item, ["title", "body"])),
      },
    },
  };
}

/**
 * Convert the built-in quality page dictionary into the shape stored by the
 * quality-page global.
 */
export function qualityPageDefaults(lang: Language): SeedData {
  const t = dictionaries[lang].qualityPage;
  const m = t.modules;
  return {
    hero: {
      ...textFields(t, ["kicker", "title", "lead", "heroTitle", "statusLabel", "statusValue"]),
      heroFacts: labelValueRows(t.heroFacts),
    },
    approachItems: t.approachItems.map((item) => textFields(item, ["title", "body", "status"])),
    processSteps: t.processSteps.map((item) =>
      textFields(item, ["step", "title", "body", "inspectionPoints", "method", "record"]),
    ),
    inspectionItems: t.inspectionItems.map((item) =>
      textFields(item, ["item", "method", "criteria", "record"]),
    ),
    traceabilityItems: t.traceabilityItems.map((item) =>
      textFields(item, ["title", "body", "status"]),
    ),
    faqs: t.faqs.map((item) => textFields(item, ["question", "answer"])),
    modules: {
      approach: textFields(m.approach, ["title", "lead", "note"]),
      process: textFields(m.process, ["title", "lead", "empty", "note"]),
      inspection: textFields(m.inspection, ["title", "lead", "empty", "note"]),
      lab: textFields(m.lab, ["title", "lead", "empty", "note"]),
      certifications: textFields(m.certifications, ["title", "lead", "empty", "note"]),
      reports: textFields(m.reports, ["title", "lead", "empty", "note"]),
      exportStandards: textFields(m.exportStandards, ["title", "lead", "empty", "note"]),
      audits: textFields(m.audits, ["title", "lead", "empty", "note"]),
      traceability: textFields(m.traceability, ["title", "lead", "note"]),
      faq: textFields(m.faq, ["title", "lead", "note", "ctaLabel"]),
    },
  };
}

/**
 * Convert the built-in about page dictionary into the shape stored by the
 * about-page global.
 */
export function aboutPageDefaults(lang: Language): SeedData {
  const t = dictionaries[lang].aboutPage;
  const m = t.modules;
  return {
    ...textFields(t, ["nameNote", "portNote"]),
    hero: {
      ...textFields(t, ["kicker", "title", "lead", "heroTitle", "statusLabel", "statusValue"]),
      heroFacts: labelValueRows(t.heroFacts),
    },
    overviewParagraphs: t.overviewParagraphs.map((item) => textFields(item, ["text"])),
    overviewFacts: labelValueRows(t.overviewFacts),
    businessItems: t.businessItems.map((item) =>
      textFields(item, ["title", "body", "linkLabel", "linkHref"]),
    ),
    strengthItems: t.strengthItems.map((item) => textFields(item, ["title", "body", "status"])),
    markets: t.markets.map((item) => textFields(item, ["name", "detail"])),
    exploreItems: t.exploreItems.map((item) =>
      textFields(item, ["pageKey", "title", "body", "linkLabel"]),
    ),
    modules: {
      overview: textFields(m.overview, ["title", "lead", "note"]),
      business: textFields(m.business, ["title", "lead", "note"]),
      strengths: textFields(m.strengths, ["title", "lead", "note"]),
      history: textFields(m.history, ["title", "lead", "empty", "note"]),
      culture: textFields(m.culture, ["title", "lead", "empty", "note"]),
      certifications: textFields(m.certifications, [
        "title",
        "lead",
        "empty",
        "note",
        "download",
        "ctaLabel",
      ]),
      markets: textFields(m.markets, ["title", "lead", "note"]),
      explore: textFields(m.explore, ["title", "lead", "note", "ctaLabel"]),
      contact: textFields(m.contact, ["title", "lead", "note", "ctaLabel", "oemCtaLabel"]),
    },
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cloneValue<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => cloneValue(item)) as T;
  }
  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, cloneValue(item)]),
    ) as T;
  }
  return value;
}

/**
 * Fill only empty fields in an existing CMS document with built-in defaults.
 * Non-empty values and array item ids from the CMS are preserved.
 */
export function fillMissingDefaults<T>(defaults: T, existing: unknown): T {
  if (Array.isArray(defaults)) {
    if (!Array.isArray(existing) || existing.length === 0) {
      return cloneValue(defaults) as T;
    }
    if (existing.length !== defaults.length) {
      return cloneValue(existing) as T;
    }
    return defaults.map((item, index) => fillMissingDefaults(item, existing[index])) as T;
  }

  if (isPlainObject(defaults)) {
    const base: Record<string, unknown> = isPlainObject(existing) ? { ...existing } : {};
    for (const [key, value] of Object.entries(defaults)) {
      base[key] = fillMissingDefaults(value, base[key]);
    }
    return base as T;
  }

  if (typeof defaults === "string") {
    return (typeof existing === "string" && existing.trim() ? existing : defaults) as T;
  }

  return (existing === undefined || existing === null || existing === "" ? defaults : existing) as T;
}
