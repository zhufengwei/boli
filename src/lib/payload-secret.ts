/**
 * Payload must never start with a predictable development fallback secret.
 * Production and local environments must provide their own high-entropy value.
 */
export function getRequiredPayloadSecret(value: string | undefined): string {
  if (!value || value.length < 32 || value === "CHANGE-ME-IN-ENV") {
    throw new Error(
      "PAYLOAD_SECRET is required and must contain at least 32 characters. Set a unique, high-entropy secret before starting Payload.",
    );
  }
  return value;
}
