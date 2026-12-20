import { describe, expect, it } from "vitest";
import { getRequiredPayloadSecret } from "../payload-secret";

describe("getRequiredPayloadSecret", () => {
  it("rejects a missing secret", () => {
    expect(() => getRequiredPayloadSecret(undefined)).toThrow(/PAYLOAD_SECRET is required/);
  });

  it("rejects short and known placeholder secrets", () => {
    expect(() => getRequiredPayloadSecret("short-secret")).toThrow(/at least 32 characters/);
    expect(() => getRequiredPayloadSecret("CHANGE-ME-IN-ENV")).toThrow(/at least 32 characters/);
  });

  it("accepts a configured secret with sufficient length", () => {
    const secret = "local-test-secret-with-more-than-32-characters";
    expect(getRequiredPayloadSecret(secret)).toBe(secret);
  });
});
