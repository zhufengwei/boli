import { describe, expect, it } from "vitest";
import { buildNomiSnapshot, nomiExportBlockReason } from "@/lib/nomi-export";
import { DEFAULT_NOMI_DISCLOSURE, mapNomiSettings } from "@/lib/nomi-settings";
import type { NomiExportInput, NomiSettingsValues } from "@/lib/nomi-types";
import { NOMI_SCHEMA_VERSION } from "@/lib/nomi-types";
import { dictionaries } from "@/lib/i18n";

function settings(overrides: Partial<NomiSettingsValues> = {}): NomiSettingsValues {
  return {
    enabled: true,
    platformUrl: "https://www.nomi.beer",
    siteId: "site_demo",
    siteDomain: "demo.example.com",
    schemaVersion: NOMI_SCHEMA_VERSION,
    disclosure: { ...DEFAULT_NOMI_DISCLOSURE },
    consent: {
      accepted: true,
      ownerName: "Demo Owner",
      ownerEmail: "owner@example.com",
      acceptedAt: "2026-12-19",
      version: "NOMI-DISCLOSURE-v1",
    },
    ...overrides,
  };
}

function input(overrides: Partial<NomiExportInput> = {}): NomiExportInput {
  return {
    locale: "en",
    settings: settings(),
    snapshotId: "snap_test_1",
    generatedAt: "2026-12-19T00:00:00.000Z",
    site: {
      nameZh: "测试玻璃有限公司",
      nameEn: "Test Glass Co., Ltd.",
      address: "Zhucheng, Shandong",
      coreProducts: "High-borosilicate glassware",
      businessScope: "R&D, production, sales",
      cooperation: "OEM/ODM",
      portName: "Qingdao Port",
      contact: {
        email: "sales@example.com",
        phone: "+1 555 0100",
        whatsapp: "+1 555 0199",
      },
    },
    series: [
      {
        id: "sc",
        docId: "1",
        code: "SC",
        name: "Single-Wall Glass Cups",
      },
    ],
    products: [
      {
        id: "10",
        name: "SC-001",
        slug: "sc-001",
        featured: false,
        seriesId: "1",
        gallery: [],
        styles: [],
      },
    ],
    factoryPage: {
      ...dictionaries.en.factoryPage,
      productionTypes: [
        {
          id: "pt1",
          name: "Hand-blown glassware",
          capacityValue: "12,000",
          capacityUnit: "pieces",
          capacityPeriod: "day",
        },
      ],
      equipmentList: [{ id: "eq1", name: "Glass forming line" }],
    },
    qualityPage: {
      ...dictionaries.en.qualityPage,
      processSteps: [{ step: "01", title: "Incoming material", body: "Checked" }],
    },
    aboutPage: {
      ...dictionaries.en.aboutPage,
      overviewParagraphs: [{ text: "Company overview." }],
    },
    compliance: {
      certifications: [
        {
          id: "cert1",
          title: "TEST certificate",
          file: { url: "/api/factory-files/file/test.pdf", filename: "test.pdf" },
        },
      ],
    },
    ...overrides,
  };
}

describe("NOMI data export", () => {
  it("blocks export when integration is disabled or consent is missing", () => {
    expect(nomiExportBlockReason(settings({ enabled: false }))).toBe(
      "NOMI integration is disabled.",
    );
    expect(
      buildNomiSnapshot(
        input({
          settings: settings({
            enabled: false,
          }),
        }),
      ),
    ).toBeNull();
    expect(
      buildNomiSnapshot(
        input({
          settings: settings({
            consent: { accepted: false },
          }),
        }),
      ),
    ).toBeNull();
    expect(nomiExportBlockReason(settings())).toBeUndefined();
  });

  it("builds a full locale snapshot with all disclosed modules", () => {
    const snapshot = buildNomiSnapshot(input());
    expect(snapshot).not.toBeNull();
    expect(snapshot).toMatchObject({
      schemaVersion: NOMI_SCHEMA_VERSION,
      snapshotId: "snap_test_1",
      siteId: "site_demo",
      siteDomain: "demo.example.com",
      locale: "en",
      generatedAt: "2026-12-19T00:00:00.000Z",
      mode: "full",
      consent: {
        version: "NOMI-DISCLOSURE-v1",
        acceptedAt: "2026-12-19",
      },
    });
    expect(snapshot?.content.site?.nameEn).toBe("Test Glass Co., Ltd.");
    expect(snapshot?.content.site?.contact).toBeUndefined();
    expect(snapshot?.content.catalog?.series[0].code).toBe("SC");
    expect(snapshot?.content.catalog?.products[0].slug).toBe("sc-001");
    expect(snapshot?.content.capabilities?.productionTypes[0].name).toBe(
      "Hand-blown glassware",
    );
    expect(snapshot?.content.capabilities?.equipment[0].name).toBe("Glass forming line");
    expect(snapshot?.content.capabilities?.process.length).toBeGreaterThan(0);
    expect(snapshot?.content.quality?.processSteps[0].title).toBe("Incoming material");
    expect(snapshot?.content.compliance?.certifications?.[0].title).toBe("TEST certificate");
    expect(snapshot?.content.about?.overviewParagraphs[0].text).toBe("Company overview.");
  });

  it("respects disclosure levels, contact opt-in and locale", () => {
    const snapshot = buildNomiSnapshot(
      input({
        locale: "zh",
        settings: settings({
          disclosure: {
            site: "public",
            catalog: "private",
            capabilities: "private",
            quality: "nomi",
            compliance: "private",
            about: "public",
            includeContact: true,
          },
        }),
      }),
    );
    expect(snapshot?.locale).toBe("zh");
    expect(snapshot?.content.site?.contact).toEqual({
      email: "sales@example.com",
      phone: "+1 555 0100",
      whatsapp: "+1 555 0199",
    });
    expect(snapshot?.content.catalog).toBeUndefined();
    expect(snapshot?.content.capabilities).toBeUndefined();
    expect(snapshot?.content.quality).toBeDefined();
    expect(snapshot?.content.compliance).toBeUndefined();
    expect(snapshot?.content.about).toBeDefined();
    expect(snapshot?.disclosure.includeContact).toBe(true);
  });

  it("omits consent metadata that was not provided and generates a snapshot id", () => {
    const snapshot = buildNomiSnapshot(
      input({
        snapshotId: undefined,
        generatedAt: undefined,
        settings: settings({ consent: { accepted: true } }),
      }),
    );
    expect(snapshot?.snapshotId).toMatch(/^snap_/);
    expect(snapshot?.consent).toEqual({});
  });

  it("sanitizes settings from the Payload global document", () => {
    expect(mapNomiSettings(undefined)).toMatchObject({
      enabled: false,
      schemaVersion: NOMI_SCHEMA_VERSION,
      disclosure: DEFAULT_NOMI_DISCLOSURE,
      consent: { accepted: false },
    });

    const mapped = mapNomiSettings({
      enabled: true,
      platformUrl: " https://www.nomi.beer ",
      siteId: " site_1 ",
      siteDomain: "example.com",
      disclosure: {
        site: "invalid",
        capabilities: "private",
        includeContact: true,
      },
      consent: {
        accepted: true,
        ownerName: "Owner",
        acceptedAt: "2026-12-19",
      },
    });
    expect(mapped.enabled).toBe(true);
    expect(mapped.platformUrl).toBe("https://www.nomi.beer");
    expect(mapped.siteId).toBe("site_1");
    expect(mapped.disclosure).toEqual({
      ...DEFAULT_NOMI_DISCLOSURE,
      capabilities: "private",
      includeContact: true,
    });
    expect(mapped.consent).toMatchObject({
      accepted: true,
      ownerName: "Owner",
      acceptedAt: "2026-12-19",
    });
  });
});
