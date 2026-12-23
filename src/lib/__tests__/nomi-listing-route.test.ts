// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { NomiListingFeed } from "@/lib/nomi-listing";

const mocks = vi.hoisted(() => ({
  loadNomiSiteListing: vi.fn(),
}));

vi.mock("@/lib/nomi-listing-source", () => ({
  loadNomiSiteListing: mocks.loadNomiSiteListing,
}));

import { GET, OPTIONS } from "@/app/nomi-site.json/route";

const sampleFeed = {
  schemaVersion: "1.0",
  kind: "nomi-site-listing",
  generatedAt: "2026-12-19T00:00:00.000Z",
  site: { url: "https://www.example.com", nameEn: "Example Glass" },
  pages: {
    home: "https://www.example.com/",
    products: "https://www.example.com/products",
    factory: "https://www.example.com/factory",
    oemOdm: "https://www.example.com/oem-odm",
    quality: "https://www.example.com/quality-control",
    about: "https://www.example.com/about",
    contact: "https://www.example.com/contact",
  },
  categories: [],
  products: [],
  consent: { version: "NOMI-LISTING-v1", acceptedAt: "2026-12-19" },
} as NomiListingFeed;

describe("GET /nomi-site.json", () => {
  beforeEach(() => {
    mocks.loadNomiSiteListing.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns the public listing feed with no-store headers when authorized", async () => {
    mocks.loadNomiSiteListing.mockResolvedValue({ status: "ok", feed: sampleFeed });
    const request = new Request("http://internal:3000/nomi-site.json", {
      headers: {
        host: "internal:3000",
        "x-forwarded-host": "www.example.com",
        "x-forwarded-proto": "https",
      },
    });

    const response = await GET(request);

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/json; charset=utf-8");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("access-control-allow-origin")).toBe("*");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(await response.json()).toEqual(sampleFeed);
    expect(mocks.loadNomiSiteListing).toHaveBeenCalledWith({
      requestOrigin: "https://www.example.com",
      envUrl: process.env.NEXT_PUBLIC_SERVER_URL,
    });
  });

  it("returns 404 when listing is disabled or not authorized", async () => {
    mocks.loadNomiSiteListing.mockResolvedValue({
      status: "disabled",
      reason: "NOMI listing is disabled.",
    });

    const response = await GET(new Request("http://localhost:3200/nomi-site.json"));

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "not_listed" });
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("returns 503 when the listing cannot be loaded", async () => {
    mocks.loadNomiSiteListing.mockResolvedValue({ status: "error" });

    const response = await GET(new Request("http://localhost:3200/nomi-site.json"));

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "listing_unavailable" });
  });

  it("supports CORS preflight", async () => {
    const response = await OPTIONS();
    expect(response.status).toBe(204);
    expect(response.headers.get("access-control-allow-methods")).toBe("GET, OPTIONS");
  });
});
