import { loadNomiSiteListing } from "@/lib/nomi-listing-source";
import { requestOriginFromHeaders } from "@/lib/site-url";

export const dynamic = "force-dynamic";

const RESPONSE_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), { status, headers: RESPONSE_HEADERS });
}

export async function GET(request: Request): Promise<Response> {
  const requestUrl = new URL(request.url);
  const requestOrigin = requestOriginFromHeaders(
    (name) => request.headers.get(name),
    requestUrl.origin,
  );

  const result = await loadNomiSiteListing({
    requestOrigin,
    envUrl: process.env.NEXT_PUBLIC_SERVER_URL,
  });

  if (result.status === "ok") return json(result.feed, 200);
  if (result.status === "disabled") return json({ error: "not_listed" }, 404);
  return json({ error: "listing_unavailable" }, 503);
}

export async function OPTIONS(): Promise<Response> {
  return new Response(null, { status: 204, headers: RESPONSE_HEADERS });
}
