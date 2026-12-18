import type { FactoryImageAsset, FactoryPhotoItem } from "./factory-types";

export interface QualityHeroFact {
  label: string;
  value: string;
}

export interface QualityProcessStep {
  step?: string;
  title: string;
  body: string;
  inspectionPoints?: string;
  method?: string;
  record?: string;
}

export interface QualityInspectionItem {
  id?: string;
  item: string;
  method?: string;
  criteria?: string;
  record?: string;
}

export interface QualityLabEquipmentItem {
  id?: string;
  name: string;
  brand?: string;
  model?: string;
  purpose?: string;
  image?: FactoryImageAsset;
}

export interface QualityFaqItem {
  id?: string;
  question: string;
  answer: string;
}

export type QualityLabPhotoItem = FactoryPhotoItem;
