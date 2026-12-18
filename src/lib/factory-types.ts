export interface FactoryImageAsset {
  url: string;
  alt?: string;
  width?: number;
  height?: number;
}

export interface FactoryFileAsset {
  url: string;
  filename?: string;
  mimeType?: string;
}

export interface FactoryVideoItem {
  id?: string;
  title: string;
  description?: string;
  location?: string;
  recordedAt?: string;
  url: string;
  embedUrl?: string;
  poster?: FactoryImageAsset;
}

export interface FactoryPhotoItem {
  id?: string;
  title: string;
  description?: string;
  location?: string;
  takenAt?: string;
  image: FactoryImageAsset;
}

export interface FactoryEquipmentItem {
  id?: string;
  name: string;
  brand?: string;
  model?: string;
  image?: FactoryImageAsset;
}

export interface FactoryCertificateItem {
  id?: string;
  title: string;
  issuer?: string;
  certificateNumber?: string;
  scope?: string;
  validUntil?: string;
  summary?: string;
  thumbnail?: FactoryImageAsset;
  file?: FactoryFileAsset;
}

export interface FactoryReportItem {
  id?: string;
  title: string;
  reportType?: string;
  reportNumber?: string;
  lab?: string;
  productModel?: string;
  material?: string;
  issuedAt?: string;
  validUntil?: string;
  summary?: string;
  thumbnail?: FactoryImageAsset;
  file?: FactoryFileAsset;
}

export interface FactoryAuditItem {
  id?: string;
  title: string;
  auditType?: string;
  auditor?: string;
  auditedAt?: string;
  result?: string;
  summary?: string;
  file?: FactoryFileAsset;
}

export interface FactoryExportStandardItem {
  id?: string;
  market?: string;
  standard: string;
  requirement?: string;
  documents?: string;
  file?: FactoryFileAsset;
}

export type FactoryCapacityPeriod = "day" | "month" | "year" | "order";

export type FactoryOrderTypeToken = "regular" | "oemOdm" | "sample" | "trial" | "rush";

export type FactoryTrialSupport = "supported" | "notSupported" | "perProject";

export type FactoryOrderStatus = "open" | "tight" | "paused" | "perProject";

export interface FactoryProductionType {
  id?: string;
  name: string;
  description?: string;
  capacityValue?: string;
  capacityUnit?: string;
  capacityPeriod?: FactoryCapacityPeriod;
  capacityBasis?: string;
  orderTypes?: FactoryOrderTypeToken[];
  moq?: string;
  batchRange?: string;
  maxOrder?: string;
  trialSupport?: FactoryTrialSupport;
  trialRange?: string;
  trialLeadTime?: string;
  sampleNote?: string;
  leadTime?: string;
  leadTimeBasis?: string;
  peakSeasonNote?: string;
  orderStatus?: FactoryOrderStatus;
  statusUpdatedAt?: string;
  orderNote?: string;
}
