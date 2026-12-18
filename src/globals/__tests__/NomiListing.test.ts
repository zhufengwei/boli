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
      consent: { ...priorConsent, accepted: false },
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
});
