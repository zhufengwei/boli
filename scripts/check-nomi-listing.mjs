#!/usr/bin/env node
/**
 * Smoke check for the public NOMI listing endpoint and Organization JSON-LD.
 *
 * Usage:
 *   node scripts/check-nomi-listing.mjs https://example.com
 *   SITE_URL=https://example.com node scripts/check-nomi-listing.mjs
 *
 * Pass `--allow-unavailable` (or set ALLOW_UNAVAILABLE=1) when running against
 * a build-only environment whose database is intentionally unreachable, such
 * as the CI smoke check. In that mode a 503 "listing_unavailable" response is
 * accepted for both public listing URLs.
 */
const args = process.argv.slice(2);
const allowUnavailable =
  args.includes("--allow-unavailable") || process.env.ALLOW_UNAVAILABLE === "1";
const rawBase = args.find((arg) => !arg.startsWith("--")) || process.env.SITE_URL || "http://localhost:3200";
const base = rawBase.replace(/\/+$/, "");

function fail(reason) {
  console.error(`[nomi-listing] FAIL ${base}: ${reason}`);
  process.exitCode = 1;
}

async function fetchChecked(path) {
  try {
    return await fetch(`${base}${path}`, {
      redirect: "follow",
      signal: AbortSignal.timeout(30000),
    });
  } catch (error) {
    fail(`${path} request failed: ${error instanceof Error ? error.message : String(error)}`);
    return undefined;
  }
}

function isValidHttpUrl(value) {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function validateFeed(feed) {
  if (!feed || typeof feed !== "object") return "response is not a JSON object";
  if (feed.schemaVersion !== "1.0") return "schemaVersion is not 1.0";
  if (feed.kind !== "nomi-site-listing") return "kind is not nomi-site-listing";
  if (!feed.site || typeof feed.site !== "object") return "site object is missing";
  if (!isValidHttpUrl(feed.site.url)) return "site.url is not a valid http(s) URL";
  if (!feed.site.nameEn && !feed.site.nameZh) return "site name is missing";
  if (!Array.isArray(feed.categories)) return "categories is not an array";
  if (!Array.isArray(feed.products)) return "products is not an array";
  if (!feed.consent || !feed.consent.version || !feed.consent.acceptedAt) {
    return "consent record is incomplete";
  }
  return undefined;
}

async function checkListingEndpoints() {
  const main = await fetchChecked("/nomi-site.json");
  if (!main) return;

  if (main.status === 404) {
    const body = await main.json().catch(() => undefined);
    if (body?.error !== "not_listed") {
      fail(`/nomi-site.json returned 404 with unexpected body: ${JSON.stringify(body)}`);
      return;
    }
    const wellKnown = await fetchChecked("/.well-known/nomi-site.json");
    if (!wellKnown) return;
    if (wellKnown.status !== 404) {
      fail(`/.well-known/nomi-site.json returned HTTP ${wellKnown.status} while listing is disabled`);
      return;
    }
    console.log(`[nomi-listing] OK ${base}/nomi-site.json (disabled -> 404)`);
    console.log(`[nomi-listing] OK ${base}/.well-known/nomi-site.json (rewrite -> 404)`);
    return;
  }

  if (main.status !== 200) {
    if (main.status === 503 && allowUnavailable) {
      const body = await main.json().catch(() => undefined);
      if (body?.error !== "listing_unavailable") {
        fail(`/nomi-site.json returned 503 with unexpected body: ${JSON.stringify(body)}`);
        return;
      }
      const wellKnown = await fetchChecked("/.well-known/nomi-site.json");
      if (!wellKnown) return;
      const aliasBody = await wellKnown.json().catch(() => undefined);
      if (wellKnown.status !== 503 || aliasBody?.error !== "listing_unavailable") {
        fail(
          `/.well-known/nomi-site.json returned HTTP ${wellKnown.status}, expected matching 503`,
        );
        return;
      }
      console.log(`[nomi-listing] OK ${base}/nomi-site.json (unavailable -> 503)`);
      console.log(
        `[nomi-listing] OK ${base}/.well-known/nomi-site.json (rewrite -> 503)`,
      );
      return;
    }
    fail(`/nomi-site.json returned HTTP ${main.status}`);
    return;
  }

  const feed = await main.json().catch(() => undefined);
  const feedError = validateFeed(feed);
  if (feedError) {
    fail(feedError);
    return;
  }

  const wellKnown = await fetchChecked("/.well-known/nomi-site.json");
  if (!wellKnown) return;
  if (wellKnown.status !== 200) {
    fail(`/.well-known/nomi-site.json returned HTTP ${wellKnown.status}, expected 200`);
    return;
  }
  const aliasFeed = await wellKnown.json().catch(() => undefined);
  const aliasError = validateFeed(aliasFeed);
  if (aliasError) {
    fail(`/.well-known/nomi-site.json: ${aliasError}`);
    return;
  }

  console.log(
    `[nomi-listing] OK ${base}/nomi-site.json (${feed.categories.length} categories, ${feed.products.length} products)`,
  );
  console.log(`[nomi-listing] OK ${base}/.well-known/nomi-site.json (rewrite -> 200)`);
}

async function checkOrganizationJsonLd() {
  const response = await fetchChecked("/");
  if (!response) return;
  if (!response.ok) {
    fail(`homepage returned HTTP ${response.status}`);
    return;
  }

  const html = await response.text();
  const scripts = [
    ...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g),
  ];
  let organization;
  for (const match of scripts) {
    try {
      const parsed = JSON.parse(match[1]);
      const candidates = Array.isArray(parsed) ? parsed : [parsed];
      const found = candidates.find(
        (item) => item && typeof item === "object" && item["@type"] === "Organization",
      );
      if (found) {
        organization = found;
        break;
      }
    } catch {
      // Ignore unrelated or malformed JSON-LD blocks and keep looking.
    }
  }

  if (!organization) {
    fail("Organization JSON-LD script is missing from homepage HTML");
    return;
  }
  if (organization["@context"] !== "https://schema.org") {
    fail("Organization JSON-LD @context is not https://schema.org");
    return;
  }
  if (typeof organization.name !== "string" || !organization.name.trim()) {
    fail("Organization JSON-LD name is missing");
    return;
  }
  if (!isValidHttpUrl(organization.url)) {
    fail("Organization JSON-LD url is not a valid http(s) URL");
    return;
  }

  console.log(`[nomi-listing] OK ${base}/ (Organization JSON-LD: ${organization.name})`);
}

if (!(base.startsWith("http://") || base.startsWith("https://"))) {
  console.error("[nomi-listing] Base URL must start with http:// or https://");
  process.exit(1);
}

console.log(`[nomi-listing] Checking ${base}`);
await checkListingEndpoints();
await checkOrganizationJsonLd();

if (process.exitCode) {
  console.error("[nomi-listing] RESULT: FAILED");
} else {
  console.log("[nomi-listing] RESULT: PASS");
}
