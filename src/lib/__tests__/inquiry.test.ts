import { describe, expect, it } from "vitest";
import {
  EMPTY_INQUIRY,
  buildInquiryPayload,
  hasErrors,
  isValidEmail,
  normalizeInquiry,
  sanitizeInquiryInput,
  validateInquiry,
} from "@/lib/inquiry";

describe("inquiry validation and payload", () => {
  it("requires name, email and message", () => {
    const errors = validateInquiry(EMPTY_INQUIRY);
    expect(errors).toEqual({ name: "required", email: "required", message: "required" });
    expect(hasErrors(errors)).toBe(true);
  });

  it("validates email format", () => {
    expect(isValidEmail("buyer@example.com")).toBe(true);
    expect(isValidEmail("not-an-email")).toBe(false);
    expect(isValidEmail("buyer@example")).toBe(false);
    expect(isValidEmail(" buyer@example.com ")).toBe(true);

    const errors = validateInquiry({
      ...EMPTY_INQUIRY,
      name: "Buyer",
      email: "not-an-email",
      message: "Need 500 cups",
    });
    expect(errors).toEqual({ email: "email" });
  });

  it("accepts a complete inquiry", () => {
    const errors = validateInquiry({
      name: "Buyer",
      company: "",
      email: "buyer@example.com",
      country: "Germany",
      interest: "Single-Wall Glass Cups (SC)",
      models: "SC-004",
      quantity: "5,000 pcs",
      message: "Please confirm specifications.",
    });
    expect(errors).toEqual({});
  });

  it("trims and limits normalised values", () => {
    const normalized = normalizeInquiry({
      ...EMPTY_INQUIRY,
      name: "  Buyer  ",
      email: "  buyer@example.com ",
      message: "x".repeat(6000),
    });
    expect(normalized.name).toBe("Buyer");
    expect(normalized.email).toBe("buyer@example.com");
    expect(normalized.message).toHaveLength(5000);
  });

  it("ignores non-string values from the network", () => {
    const cleaned = sanitizeInquiryInput({
      name: 42,
      email: "buyer@example.com",
      message: ["x"],
      models: " SC-001 ",
    });
    expect(cleaned).toEqual({
      name: "",
      company: "",
      email: "buyer@example.com",
      country: "",
      interest: "",
      models: "SC-001",
      quantity: "",
      message: "",
    });
  });

  it("builds a payload with a readable combined product field", () => {
    const payload = buildInquiryPayload(
      {
        ...EMPTY_INQUIRY,
        name: "Buyer",
        email: "buyer@example.com",
        interest: "Glass Storage Jars (ST)",
        models: "ST-012",
        message: "Interested in a sample.",
      },
      { language: "en", sourcePage: "homepage" },
    );
    expect(payload.product).toBe("Glass Storage Jars (ST) | ST-012");
    expect(payload.language).toBe("en");
    expect(payload.sourcePage).toBe("homepage");
  });
});
