import type { FactoryCertificateItem } from "./factory-types";

export interface AboutHeroFact {
  label: string;
  value: string;
}

export interface AboutParagraph {
  id?: string;
  text: string;
}

export interface AboutFact {
  label: string;
  value: string;
}

export interface AboutBusinessItem {
  id?: string;
  title: string;
  body: string;
  linkLabel?: string;
  linkHref?: string;
}

export interface AboutStrengthItem {
  title: string;
  body: string;
  status?: string;
}

export interface AboutMilestoneItem {
  id?: string;
  period?: string;
  title: string;
  body: string;
  status?: string;
}

export interface AboutCultureItem {
  id?: string;
  label?: string;
  title: string;
  body: string;
}

export interface AboutMarketItem {
  id?: string;
  name: string;
  detail: string;
}

export type AboutPageKey = "factory" | "oemOdm" | "quality" | "products";

export interface AboutExploreItem {
  id?: string;
  pageKey: AboutPageKey;
  title: string;
  body: string;
  linkLabel?: string;
}

export type AboutCertificateItem = FactoryCertificateItem;
