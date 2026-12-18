import type { FieldHook } from "payload";
import { pinyin } from "pinyin-pro";

export function slugify(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";
  const source = /[\u3400-\u9fff]/.test(trimmed)
    ? pinyin(trimmed, { toneType: "none", nonZh: "consecutive" })
    : trimmed;
  return source
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function createAutoSlugHook(sourceField = "name"): FieldHook {
  return ({ value, siblingData, data }) => {
    if (typeof value === "string") {
      const normalized = slugify(value);
      if (normalized) return normalized;
    }
    const siblingDataRecord = siblingData as Record<string, unknown> | undefined;
    const documentData = data as Record<string, unknown> | undefined;
    const source = siblingDataRecord?.[sourceField] ?? documentData?.[sourceField];
    if (typeof source === "string") {
      const generated = slugify(source);
      if (generated) return generated;
    }
    return typeof value === "string" ? value : "";
  };
}

export const autoSlugFromName = createAutoSlugHook("name");
export const autoSlugFromTitle = createAutoSlugHook("title");
