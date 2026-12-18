import type { Dictionary, Language } from "./i18n";
import type { CmsProduct, ProductSeriesItem } from "./site-content";
import type { SharedComplianceData } from "./cms-mappers";

export const NOMI_SCHEMA_VERSION = "1.0" as const;

/**
 * Disclosure scope chosen by the independent site owner.
 * - public: may be displayed by NOMI to all visitors
 * - nomi: submitted to NOMI for platform review and display to NOMI users
 *         (including NOMI paid users)
 * - private: not submitted to NOMI
 */
export type NomiDisclosureLevel = "public" | "nomi" | "private";

export const NOMI_DISCLOSURE_LEVELS: readonly NomiDisclosureLevel[] = [
  "public",
  "nomi",
  "private",
];

export type NomiModuleKey =
  | "site"
  | "catalog"
  | "capabilities"
  | "quality"
  | "compliance"
  | "about";

export const NOMI_MODULE_KEYS: readonly NomiModuleKey[] = [
  "site",
  "catalog",
  "capabilities",
  "quality",
  "compliance",
  "about",
];

export interface NomiDisclosureConfig {
  site: NomiDisclosureLevel;
  catalog: NomiDisclosureLevel;
  capabilities: NomiDisclosureLevel;
  quality: NomiDisclosureLevel;
  compliance: NomiDisclosureLevel;
  about: NomiDisclosureLevel;
  includeContact: boolean;
}

export interface NomiConsentRecord {
  accepted: boolean;
  ownerName?: string;
  ownerEmail?: string;
  acceptedAt?: string;
  version?: string;
}

export interface NomiSettingsValues {
  enabled: boolean;
  platformUrl?: string;
  siteId?: string;
  siteDomain?: string;
  schemaVersion: string;
  disclosure: NomiDisclosureConfig;
  consent: NomiConsentRecord;
}

export interface NomiSiteProfile {
  nameZh?: string;
  nameEn?: string;
  address?: string;
  coreProducts?: string;
  businessScope?: string;
  cooperation?: string;
  portName?: string;
  contact?: {
    email?: string;
    phone?: string;
    whatsapp?: string;
  };
}

export interface NomiCatalogData {
  series: ProductSeriesItem[];
  products: CmsProduct[];
}

export interface NomiCapabilitiesData {
  productionTypes: Dictionary["factoryPage"]["productionTypes"];
  equipment: Dictionary["factoryPage"]["equipmentList"];
  videos: Dictionary["factoryPage"]["videos"];
  gallery: Dictionary["factoryPage"]["gallery"];
  process: Dictionary["factoryPage"]["modules"]["process"]["steps"];
  rnd: Dictionary["factoryPage"]["modules"]["rnd"]["items"];
  warehouse: Dictionary["factoryPage"]["modules"]["warehouse"]["items"];
  cooperation: Dictionary["factoryPage"]["modules"]["cooperation"]["items"];
}

export interface NomiQualityData {
  processSteps: Dictionary["qualityPage"]["processSteps"];
  inspectionItems: Dictionary["qualityPage"]["inspectionItems"];
  labPhotos: Dictionary["qualityPage"]["labPhotos"];
  labEquipment: Dictionary["qualityPage"]["labEquipment"];
  traceabilityItems: Dictionary["qualityPage"]["traceabilityItems"];
}

export interface NomiAboutData {
  overviewParagraphs: Dictionary["aboutPage"]["overviewParagraphs"];
  overviewFacts: Dictionary["aboutPage"]["overviewFacts"];
  businessItems: Dictionary["aboutPage"]["businessItems"];
  strengthItems: Dictionary["aboutPage"]["strengthItems"];
  milestones: Dictionary["aboutPage"]["milestones"];
  cultureItems: Dictionary["aboutPage"]["cultureItems"];
  markets: Dictionary["aboutPage"]["markets"];
  portNote?: string;
}

/**
 * Standard full snapshot for one locale. NOMI stores en and zh snapshots
 * against the same siteId and matches entities by their stable IDs.
 */
export interface NomiSnapshot {
  schemaVersion: typeof NOMI_SCHEMA_VERSION;
  snapshotId: string;
  siteId?: string;
  siteDomain?: string;
  locale: Language;
  generatedAt: string;
  mode: "full";
  disclosure: NomiDisclosureConfig;
  consent: {
    version?: string;
    acceptedAt?: string;
  };
  content: {
    site?: NomiSiteProfile;
    catalog?: NomiCatalogData;
    capabilities?: NomiCapabilitiesData;
    quality?: NomiQualityData;
    compliance?: SharedComplianceData;
    about?: NomiAboutData;
  };
}

export interface NomiExportInput {
  locale: Language;
  settings: NomiSettingsValues;
  site: NomiSiteProfile;
  series: ProductSeriesItem[];
  products: CmsProduct[];
  factoryPage: Dictionary["factoryPage"];
  qualityPage: Dictionary["qualityPage"];
  aboutPage: Dictionary["aboutPage"];
  compliance: SharedComplianceData;
  generatedAt?: string;
  snapshotId?: string;
}

export interface NomiExportResult {
  generatedAt: string;
  settings: NomiSettingsValues;
  blockedReason?: string;
  snapshots: {
    en: NomiSnapshot | null;
    zh: NomiSnapshot | null;
  };
}
