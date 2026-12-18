#!/usr/bin/env node
/**
 * Post-deployment / scheduled smoke check for the fixed footer technical-support credit.
 *
 * Usage:
 *   node scripts/check-footer-credit.mjs https://example.com
 *   SITE_URL=https://example.com node scripts/check-footer-credit.mjs
 */
const rawBase = process.argv[2] || process.env.SITE_URL || "http://localhost:3200";
const base = rawBase.replace(/\/+$/, "");

const EXPECTED_HREF = "https://www.nomi.beer";
const EXPECTED_TEXT = "Technical support: Nomi Culture";
const ROUTES = ["/", "/products", "/factory", "/quality-control", "/about", "/contact"];
const ANCHOR_PATTERN = /<a\b[^>]*data-testid="technical-support-credit"[^>]*>([\s\S]*?)<\/a>/;

function fail(route, reason) {
  console.error(`[footer-credit] FAIL ${base}${route}: ${reason}`);
  process.exitCode = 1;
}

async function checkRoute(route) {
  let response;
  try {
    response = await fetch(`${base}${route}`, {
      redirect: "follow",
      signal: AbortSignal.timeout(30000),
    });
  } catch (error) {
    fail(route, `request failed: ${error instanceof Error ? error.message : String(error)}`);
    return;
  }

  if (!response.ok) {
    fail(route, `HTTP ${response.status}`);
    return;
  }

  const html = await response.text();
  const match = html.match(ANCHOR_PATTERN);
  if (!match) {
    fail(route, "technical-support-credit link is missing from rendered HTML");
    return;
  }

  const anchorTag = match[0].slice(0, match[0].indexOf(">") + 1);
  const text = match[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

  if (!anchorTag.includes(`href="${EXPECTED_HREF}"`)) {
    fail(route, `link href is not ${EXPECTED_HREF}`);
    return;
  }
  if (!anchorTag.includes('target="_blank"')) {
    fail(route, 'link is missing target="_blank"');
    return;
  }
  if (!/\brel="[^"]*noopener[^"]*"[^>]*/.test(anchorTag) || !anchorTag.includes("noreferrer")) {
    fail(route, 'link is missing rel="noopener noreferrer"');
    return;
  }
  if (!text.includes(EXPECTED_TEXT) && !text.includes("技术支持：诺米文化")) {
    fail(route, `link text is not the fixed credit (got "${text}")`);
    return;
  }

  console.log(`[footer-credit] OK ${base}${route}`);
}

if (!(base.startsWith("http://") || base.startsWith("https://"))) {
  console.error("[footer-credit] Base URL must start with http:// or https://");
  process.exit(1);
}

console.log(`[footer-credit] Checking ${base} (${ROUTES.length} routes)`);
for (const route of ROUTES) {
  await checkRoute(route);
}

if (process.exitCode) {
  console.error("[footer-credit] RESULT: FAILED");
} else {
  console.log("[footer-credit] RESULT: PASS");
}
