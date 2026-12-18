export interface InquiryInput {
  name: string;
  company: string;
  email: string;
  country: string;
  interest: string;
  models: string;
  quantity: string;
  message: string;
}

export type InquiryField = keyof InquiryInput;
export type InquiryErrors = Partial<Record<InquiryField, "required" | "email">>;

export const EMPTY_INQUIRY: InquiryInput = {
  name: "",
  company: "",
  email: "",
  country: "",
  interest: "",
  models: "",
  quantity: "",
  message: "",
};

export const INQUIRY_LIMITS: Record<InquiryField, number> = {
  name: 160,
  company: 200,
  email: 254,
  country: 100,
  interest: 200,
  models: 300,
  quantity: 100,
  message: 5000,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

export function validateInquiry(input: InquiryInput): InquiryErrors {
  const errors: InquiryErrors = {};
  if (!input.name.trim()) errors.name = "required";
  if (!input.email.trim()) errors.email = "required";
  else if (!isValidEmail(input.email)) errors.email = "email";
  if (!input.message.trim()) errors.message = "required";
  return errors;
}

export function hasErrors(errors: InquiryErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function normalizeInquiry(input: InquiryInput): InquiryInput {
  const normalized = {} as InquiryInput;
  for (const key of Object.keys(INQUIRY_LIMITS) as InquiryField[]) {
    normalized[key] = String(input[key] ?? "").trim().slice(0, INQUIRY_LIMITS[key]);
  }
  return normalized;
}

export function sanitizeInquiryInput(raw: unknown): InquiryInput {
  const source = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const cleaned = {} as InquiryInput;
  for (const key of Object.keys(INQUIRY_LIMITS) as InquiryField[]) {
    const value = source[key];
    cleaned[key] = typeof value === "string" ? value.trim().slice(0, INQUIRY_LIMITS[key]) : "";
  }
  return cleaned;
}

export interface InquiryPayload extends InquiryInput {
  /** Legacy combined field kept for existing Payload records and API consumers. */
  product: string;
  language: string;
  sourcePage: string;
}

export function buildInquiryPayload(
  input: InquiryInput,
  meta: { language: string; sourcePage: string },
): InquiryPayload {
  const normalized = normalizeInquiry(input);
  const product = [normalized.interest, normalized.models].filter(Boolean).join(" | ");
  return {
    ...normalized,
    product: product.slice(0, 300),
    language: meta.language.slice(0, 10),
    sourcePage: meta.sourcePage.slice(0, 100),
  };
}
