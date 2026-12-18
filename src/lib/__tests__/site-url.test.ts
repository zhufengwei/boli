import { describe, expect, it } from "vitest";
import {
  absoluteSiteUrl,
  normalizeSiteUrl,
  requestOriginFromHeaders,
  resolveSiteUrl,
} from "@/lib/site-url";

describe("site URL helpers", () => {
  it("normalizes configured URLs and adds a default https scheme", () => {
    expect(normalizeSiteUrl("https://www.example.com/")).toBe("https://www.example.com");
    expect(normalizeSiteUrl(" www.example.com/path/// ")).toBe(
      "https://www.example.com/path",
    );
    expect(normalizeSiteUrl("http://localhost:3200/")).toBe("http://localhost:3200");
    expect(normalizeSiteUrl("")).toBeUndefined();
    expect(normalizeSiteUrl(undefined)).toBeUndefined();
    expect(normalizeSiteUrl("ftp://example.com")).toBeUndefined();
    expect(normalizeSiteUrl("not a url")).toBeUndefined();
  });

  it("resolves configured site URL first, then env, then request origin", () => {
    expect(
      resolveSiteUrl({
        configured: "https://configured.example.com/",
        envUrl: "https://env.example.com",
        requestOrigin: "https://request.example.com",
      }),
    ).toBe("https://configured.example.com");
    expect(
      resolveSiteUrl({
        configured: "  ",
        envUrl: "https://env.example.com/",
        requestOrigin: "https://request.example.com",
      }),
    ).toBe("https://env.example.com");
    expect(
      resolveSiteUrl({
        envUrl: "",
        requestOrigin: "https://request.example.com/",
      }),
    ).toBe("https://request.example.com");
    expect(resolveSiteUrl({})).toBeUndefined();
  });

  it("derives the public origin from forwarded headers", () => {
    const headers = new Map<string, string>([
      ["host", "internal:3000"],
      ["x-forwarded-host", "www.example.com, proxy.internal"],
      ["x-forwarded-proto", "https, http"],
    ]);
    expect(requestOriginFromHeaders((name) => headers.get(name))).toBe("https://www.example.com");

    const hostOnly = new Map<string, string>([["host", "localhost:3200"]]);
    expect(requestOriginFromHeaders((name) => hostOnly.get(name))).toBe("http://localhost:3200");
    expect(requestOriginFromHeaders(() => null, "https://fallback.example.com/")).toBe(
      "https://fallback.example.com",
    );
  });

  it("builds absolute asset URLs from relative paths and rejects unsafe schemes", () => {
    expect(absoluteSiteUrl("https://www.example.com", "/api/media/file/logo.png")).toBe(
      "https://www.example.com/api/media/file/logo.png",
    );
    expect(absoluteSiteUrl("https://www.example.com", "https://cdn.example.com/a.png")).toBe(
      "https://cdn.example.com/a.png",
    );
    expect(absoluteSiteUrl("https://www.example.com", "javascript:alert(1)")).toBeUndefined();
    expect(absoluteSiteUrl("https://www.example.com", "")).toBeUndefined();
    expect(absoluteSiteUrl(undefined, "/a.png")).toBeUndefined();
  });
});
