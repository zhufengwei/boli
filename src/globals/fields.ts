import type { Field } from "payload";

export function localizedText(name: string, label: string, description?: string, required = false): Field {
  return {
    name,
    type: "text",
    label,
    localized: true,
    ...(required ? { required: true } : {}),
    ...(description ? { admin: { description } } : {}),
  };
}

export function localizedTextarea(
  name: string,
  label: string,
  description?: string,
  required = false,
): Field {
  return {
    name,
    type: "textarea",
    label,
    localized: true,
    ...(required ? { required: true } : {}),
    ...(description ? { admin: { description } } : {}),
  };
}

export function imageUpload(name: string, label: string, description?: string): Field {
  return {
    name,
    type: "upload",
    relationTo: "media",
    label,
    ...(description ? { admin: { description } } : {}),
  };
}
