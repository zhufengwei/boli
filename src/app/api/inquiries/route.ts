import { NextResponse } from "next/server";
import config from "@payload-config";
import { getPayload } from "payload";
import {
  buildInquiryPayload,
  hasErrors,
  sanitizeInquiryInput,
  validateInquiry,
} from "@/lib/inquiry";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;
const requestWindows = new Map<string, { count: number; resetAt: number }>();

/**
 * Trust only x-real-ip, which must be overwritten by the deployment's trusted
 * reverse proxy. Missing or malformed values share a fallback bucket, so
 * omitting the trusted header cannot bypass the process-local limiter.
 * Never trust x-forwarded-for unless the proxy explicitly sanitizes it.
 */
function getClientKey(request: Request): string | undefined {
  const trustedIp = request.headers.get("x-real-ip")?.trim();
  return trustedIp && !trustedIp.includes(",") ? trustedIp : "unresolved-client";
}

function isRateLimited(key: string, now = Date.now()): boolean {
  if (requestWindows.size > 5_000) {
    for (const [entryKey, entry] of requestWindows) {
      if (entry.resetAt <= now) requestWindows.delete(entryKey);
    }
  }

  const current = requestWindows.get(key);
  if (!current || current.resetAt <= now) {
    requestWindows.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  current.count += 1;
  return current.count > MAX_REQUESTS_PER_WINDOW;
}

async function readLimitedBody(request: Request, maxBytes: number): Promise<string | null> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let totalBytes = 0;
  let result = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return null;
      }
      result += decoder.decode(value, { stream: true });
    }
    result += decoder.decode();
    return result;
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 20_000) {
    return NextResponse.json({ ok: false, error: "Request too large" }, { status: 413 });
  }

  const clientKey = getClientKey(request);
  if (isRateLimited(clientKey)) {
    return NextResponse.json(
      { ok: false, error: "Too many inquiries. Please try again later." },
      { status: 429, headers: { "Retry-After": String(WINDOW_MS / 1000) } },
    );
  }

  let raw: unknown;
  try {
    const bodyText = await readLimitedBody(request, 20_000);
    if (bodyText === null) {
      return NextResponse.json({ ok: false, error: "Request too large" }, { status: 413 });
    }
    raw = JSON.parse(bodyText) as unknown;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const input = sanitizeInquiryInput(raw);
  const errors = validateInquiry(input);
  if (hasErrors(errors)) {
    return NextResponse.json(
      { ok: false, error: "Missing or invalid required fields", fields: errors },
      { status: 400 },
    );
  }

  const body = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const meta = {
    language: typeof body.language === "string" ? body.language : "en",
    sourcePage: typeof body.sourcePage === "string" ? body.sourcePage : "website",
  };
  const inquiry = buildInquiryPayload(input, meta);
  const whatsapp = typeof body.whatsapp === "string" ? body.whatsapp.trim().slice(0, 80) : "";

  try {
    const payload = await getPayload({ config });
    await payload.create({
      collection: "inquiries",
      data: {
        name: inquiry.name,
        company: inquiry.company,
        email: inquiry.email,
        country: inquiry.country,
        whatsapp,
        product: inquiry.product,
        interest: inquiry.interest,
        models: inquiry.models,
        quantity: inquiry.quantity,
        language: inquiry.language,
        message: inquiry.message,
        status: "new",
        sourcePage: inquiry.sourcePage,
      },
      overrideAccess: true,
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("Failed to save inquiry", error);
    return NextResponse.json({ ok: false, error: "Unable to save inquiry" }, { status: 500 });
  }
}
