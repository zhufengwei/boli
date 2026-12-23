/**
 * Helpers for resolving absolute public site URLs from configured values,
 * environment variables or incoming request headers.
 */

export function normalizeSiteUrl(value?: string | null): string | undefined {
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (!trimmed) return undefined;

  const candidate = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return undefined;
    if (!parsed.hostname) return undefined;
    const pathname = parsed.pathname.replace(/\/+$/, "");
    return `${parsed.protocol}//${parsed.host}${pathname}`;
  } catch {
    return undefined;
  }
}

export function absoluteSiteUrl(siteUrl: string | undefined, pathOrUrl?: string | null): string | undefined {
  const base = normalizeSiteUrl(siteUrl);
  if (!base || !pathOrUrl) return undefined;
  const trimmed = pathOrUrl.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed, `${base}/`);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return undefined;
    return parsed.toString();
  } catch {
    return undefined;
  }
}

function firstHeaderValue(value?: string | null): string | undefined {
  const first = value?.split(",")[0]?.trim();
  return first || undefined;
}

/**
 * Derives the public origin from reverse-proxy headers when available,
 * falling back to the supplied origin (for example from `request.url`).
 */
export function requestOriginFromHeaders(
  getHeader: (name: string) => string | null | undefined,
  fallbackOrigin?: string | null,
): string | undefined {
  const host =
    firstHeaderValue(getHeader("x-forwarded-host")) ?? firstHeaderValue(getHeader("host"));
  if (host) {
    const proto = firstHeaderValue(getHeader("x-forwarded-proto")) ?? "http";
    const origin = normalizeSiteUrl(`${proto}://${host}`);
    if (origin) return origin;
  }
  return normalizeSiteUrl(fallbackOrigin);
}

export interface ResolveSiteUrlOptions {
  configured?: string | null;
  envUrl?: string | null;
  requestOrigin?: string | null;
}

/**
 * Priority: explicit site settings -> NEXT_PUBLIC_SERVER_URL -> request origin.
 */
export function resolveSiteUrl({
  configured,
  envUrl,
  requestOrigin,
}: ResolveSiteUrlOptions): string | undefined {
  return (
    normalizeSiteUrl(configured) ??
    normalizeSiteUrl(envUrl) ??
    normalizeSiteUrl(requestOrigin)
  );
}
