import { describe, expect, it } from "vitest";
import { resetConsentWhenListingScopeChanges } from "../NomiListing";

const priorConsent = {
  accepted: true,
  ownerName: "Example Owner",
  ownerEmail: "owner@example.com",
  acceptedAt: "2026-12-18T10:00:00.000Z",
  version: "NOMI-LISTING-v1",
};

describe("NOMI listing consent invalidation", () => {
  it("invalidates consent when listing is disabled", async () => {
    const result = await resetConsentWhenListingScopeChanges({
      data: { enabled: false },
      originalDoc: { enabled: true, consent: priorConsent },
    } as never);

    expect(result).toMatchObject({
      enabled: false,
      consent: { ...priorConsent, accepted: false, acceptedAt: "" },
    });
  });

  it("clears the prior acceptance timestamp when the owner withdraws consent", async () => {
    const result = await resetConsentWhenListingScopeChanges({
      data: { consent: { accepted: false } },
      originalDoc: { enabled: true, consent: priorConsent },
    } as never);

    expect(result).toMatchObject({
      consent: { accepted: false, acceptedAt: "" },
    });
  });

  it("invalidates consent when the recorded acceptance time changes", async () => {
    const result = await resetConsentWhenListingScopeChanges({
      data: { consent: { acceptedAt: "2026-12-19T10:00:00.000Z" } },
      originalDoc: { enabled: true, consent: priorConsent },
    } as never);

    expect(result).toMatchObject({
      consent: {
        ...priorConsent,
        acceptedAt: "2026-12-19T10:00:00.000Z",
        accepted: false,
      },
    });
  });
  it.each([
    ["ownerName", "New Owner"],
    ["ownerEmail", "new-owner@example.com"],
    ["version", "NOMI-LISTING-v2"],
  ])("invalidates consent when %s changes", async (field, value) => {
    const result = await resetConsentWhenListingScopeChanges({
      data: { consent: { [field]: value } },
      originalDoc: { enabled: true, consent: priorConsent },
    } as never);

    expect(result).toMatchObject({
      consent: { accepted: false, acceptedAt: "", [field]: value },
    });
  });

  it.each([
    ["siteUrl", "https://new.example.com"],
    ["includeProducts", false],
    ["includeContact", true],
  ])("invalidates consent when public listing scope %s changes", async (field, value) => {
    const result = await resetConsentWhenListingScopeChanges({
      data: { [field]: value },
      originalDoc: {
        enabled: true,
        siteUrl: "https://www.example.com",
        includeProducts: true,
        includeContact: false,
        consent: priorConsent,
      },
    } as never);

    expect(result).toMatchObject({
      [field]: value,
      consent: { ...priorConsent, accepted: false, acceptedAt: "" },
    });
  });

  it("sets a server-generated timestamp and fixed version on fresh consent", async () => {
    const before = Date.now();
    const result = await resetConsentWhenListingScopeChanges({
      data: { consent: { accepted: true, ownerName: "Example Owner", ownerEmail: "owner@example.com", acceptedAt: "client-controlled", version: "client-controlled" } },
      originalDoc: { enabled: false, consent: { accepted: false } },
      req: { user: { id: "admin-1" } },
    } as never) as { consent: { accepted: boolean; acceptedAt: string; version: string } };
    const timestamp = Date.parse(result.consent.acceptedAt);
    expect(result.consent.accepted).toBe(true);
    expect(Number.isFinite(timestamp)).toBe(true);
    expect(timestamp).toBeGreaterThanOrEqual(before);
    expect(timestamp).toBeLessThanOrEqual(Date.now());
    expect(result.consent.version).toBe("NOMI-LISTING-v1");
  });

  it("refuses fresh consent without an authenticated actor and owner identity", async () => {
    const result = await resetConsentWhenListingScopeChanges({
      data: { consent: { accepted: true, ownerName: " ", ownerEmail: "" } },
      originalDoc: { enabled: false, consent: { accepted: false } },
      req: { user: null },
    } as never) as { consent: { accepted: boolean; acceptedAt: string } };
    expect(result.consent.accepted).toBe(false);
    expect(result.consent.acceptedAt).toBe("");
  });

  it("records server time on the first consent document creation", async () => {
    const result = await resetConsentWhenListingScopeChanges({
      data: { consent: { accepted: true, ownerName: "Example Owner", ownerEmail: "owner@example.com", acceptedAt: "forged" } },
      originalDoc: undefined,
      req: { user: { id: "admin-1" } },
    } as never) as { consent: { accepted: boolean; acceptedAt: string } };
    expect(result.consent.accepted).toBe(true);
    expect(result.consent.acceptedAt).not.toBe("forged");
    expect(Number.isFinite(Date.parse(result.consent.acceptedAt))).toBe(true);
  });
});
