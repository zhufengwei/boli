import { NextResponse } from "next/server";
import config from "@payload-config";
import { getPayload } from "payload";
import {
  buildInquiryPayload,
  hasErrors,
  sanitizeInquiryInput,
  validateInquiry,
} from "@/lib/inquiry";

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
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
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("Failed to save inquiry", error);
    return NextResponse.json({ ok: false, error: "Unable to save inquiry" }, { status: 500 });
  }
}
