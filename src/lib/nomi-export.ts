import {
  NOMI_SCHEMA_VERSION,
  type NomiAboutData,
  type NomiCapabilitiesData,
  type NomiExportInput,
  type NomiQualityData,
  type NomiSettingsValues,
  type NomiSiteProfile,
  type NomiSnapshot,
} from "./nomi-types";

/**
 * Returns why a snapshot must not be generated yet, or undefined when the
 * site is enabled and the owner disclosure consent has been recorded.
 */
export function nomiExportBlockReason(settings: NomiSettingsValues): string | undefined {
  if (!settings.enabled) return "NOMI integration is disabled.";
  if (!settings.consent.accepted) {
    return "Site owner disclosure consent has not been accepted.";
  }
  return undefined;
}

function createSnapshotId(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return `snap_${globalThis.crypto.randomUUID()}`;
  }
  return `snap_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function buildSiteProfile(
  site: NomiSiteProfile,
  includeContact: boolean,
): NomiSiteProfile {
  const profile: NomiSiteProfile = { ...site };
  if (!includeContact) {
    delete profile.contact;
  } else if (profile.contact) {
    const contact = Object.fromEntries(
      Object.entries(profile.contact).filter(([, value]) => Boolean(value)),
    );
    if (Object.keys(contact).length > 0) {
      profile.contact = contact;
    } else {
      delete profile.contact;
    }
  }
  return profile;
}

function buildCapabilities(
  input: NomiExportInput,
): NomiCapabilitiesData {
  return {
    productionTypes: input.factoryPage.productionTypes,
    equipment: input.factoryPage.equipmentList,
    videos: input.factoryPage.videos,
    gallery: input.factoryPage.gallery,
    process: input.factoryPage.modules.process.steps,
    rnd: input.factoryPage.modules.rnd.items,
    warehouse: input.factoryPage.modules.warehouse.items,
    cooperation: input.factoryPage.modules.cooperation.items,
  };
}

function buildQuality(input: NomiExportInput): NomiQualityData {
  return {
    processSteps: input.qualityPage.processSteps,
    inspectionItems: input.qualityPage.inspectionItems,
    labPhotos: input.qualityPage.labPhotos,
    labEquipment: input.qualityPage.labEquipment,
    traceabilityItems: input.qualityPage.traceabilityItems,
  };
}

function buildAbout(input: NomiExportInput): NomiAboutData {
  return {
    overviewParagraphs: input.aboutPage.overviewParagraphs,
    overviewFacts: input.aboutPage.overviewFacts,
    businessItems: input.aboutPage.businessItems,
    strengthItems: input.aboutPage.strengthItems,
    milestones: input.aboutPage.milestones,
    cultureItems: input.aboutPage.cultureItems,
    markets: input.aboutPage.markets,
    portNote: input.aboutPage.portNote,
  };
}

/**
 * Builds the full NOMI snapshot for one locale from already-mapped site data.
 * Returns null when integration is disabled or the owner has not consented to
 * disclosure. Modules marked "private" are omitted from the snapshot.
 */
export function buildNomiSnapshot(input: NomiExportInput): NomiSnapshot | null {
  const { settings } = input;
  if (nomiExportBlockReason(settings)) return null;

  const { disclosure } = settings;
  const content: NomiSnapshot["content"] = {};

  if (disclosure.site !== "private") {
    content.site = buildSiteProfile(input.site, disclosure.includeContact);
  }
  if (disclosure.catalog !== "private") {
    content.catalog = {
      series: input.series,
      products: input.products,
    };
  }
  if (disclosure.capabilities !== "private") {
    content.capabilities = buildCapabilities(input);
  }
  if (disclosure.quality !== "private") {
    content.quality = buildQuality(input);
  }
  if (disclosure.compliance !== "private") {
    content.compliance = input.compliance;
  }
  if (disclosure.about !== "private") {
    content.about = buildAbout(input);
  }

  const consent: NomiSnapshot["consent"] = {};
  if (settings.consent.version) consent.version = settings.consent.version;
  if (settings.consent.acceptedAt) consent.acceptedAt = settings.consent.acceptedAt;

  return {
    schemaVersion: NOMI_SCHEMA_VERSION,
    snapshotId: input.snapshotId ?? createSnapshotId(),
    ...(settings.siteId ? { siteId: settings.siteId } : {}),
    ...(settings.siteDomain ? { siteDomain: settings.siteDomain } : {}),
    locale: input.locale,
    generatedAt: input.generatedAt ?? new Date().toISOString(),
    mode: "full",
    disclosure: { ...disclosure },
    consent,
    content,
  };
}
