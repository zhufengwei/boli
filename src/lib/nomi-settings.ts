import {
  NOMI_DISCLOSURE_LEVELS,
  NOMI_SCHEMA_VERSION,
  type NomiDisclosureConfig,
  type NomiDisclosureLevel,
  type NomiSettingsValues,
} from "./nomi-types";

type RawDoc = Record<string, unknown>;

function isRecord(value: unknown): value is RawDoc {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asObject(value: unknown): RawDoc | undefined {
  return isRecord(value) ? value : undefined;
}

function getString(doc: RawDoc | undefined, key: string): string | undefined {
  const value = doc?.[key];
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

export const DEFAULT_NOMI_DISCLOSURE: NomiDisclosureConfig = {
  site: "public",
  catalog: "public",
  capabilities: "nomi",
  quality: "nomi",
  compliance: "nomi",
  about: "public",
  includeContact: false,
};

function isDisclosureLevel(value: unknown): value is NomiDisclosureLevel {
  return (
    typeof value === "string" &&
    (NOMI_DISCLOSURE_LEVELS as readonly string[]).includes(value)
  );
}

function pickLevel(value: unknown, fallback: NomiDisclosureLevel): NomiDisclosureLevel {
  return isDisclosureLevel(value) ? value : fallback;
}

export function mapNomiSettings(doc: RawDoc | undefined): NomiSettingsValues {
  const raw = doc ?? {};
  const disclosureDoc = asObject(raw.disclosure) ?? {};
  const consentDoc = asObject(raw.consent) ?? {};

  return {
    enabled: raw.enabled === true,
    platformUrl: getString(raw, "platformUrl"),
    siteId: getString(raw, "siteId"),
    siteDomain: getString(raw, "siteDomain"),
    schemaVersion: getString(raw, "schemaVersion") ?? NOMI_SCHEMA_VERSION,
    disclosure: {
      site: pickLevel(disclosureDoc.site, DEFAULT_NOMI_DISCLOSURE.site),
      catalog: pickLevel(disclosureDoc.catalog, DEFAULT_NOMI_DISCLOSURE.catalog),
      capabilities: pickLevel(
        disclosureDoc.capabilities,
        DEFAULT_NOMI_DISCLOSURE.capabilities,
      ),
      quality: pickLevel(disclosureDoc.quality, DEFAULT_NOMI_DISCLOSURE.quality),
      compliance: pickLevel(disclosureDoc.compliance, DEFAULT_NOMI_DISCLOSURE.compliance),
      about: pickLevel(disclosureDoc.about, DEFAULT_NOMI_DISCLOSURE.about),
      includeContact: disclosureDoc.includeContact === true,
    },
    consent: {
      accepted: consentDoc.accepted === true,
      ownerName: getString(consentDoc, "ownerName"),
      ownerEmail: getString(consentDoc, "ownerEmail"),
      acceptedAt: getString(consentDoc, "acceptedAt"),
      version: getString(consentDoc, "version"),
    },
  };
}
