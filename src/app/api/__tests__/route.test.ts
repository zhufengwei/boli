// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  getPayload: vi.fn(),
}));

vi.mock("payload", () => ({
  getPayload: mocks.getPayload,
}));

import { POST } from "../inquiries/route";

let testIpSequence = 10;

function makeRequest(body: unknown, extraHeaders: Record<string, string> = {}) {
  return new Request("http://localhost/api/inquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-real-ip": "198.51.100." + testIpSequence++, ...extraHeaders },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const validBody = {
  name: "Anna Weber",
  company: "Nordic Home GmbH",
  email: "anna@example.de",
  country: "Germany",
  interest: "Glass Storage Jars (ST)",
  models: "ST-012",
  quantity: "5,000 pcs",
  message: "Please confirm specifications.",
  language: "en",
  sourcePage: "homepage",
};

describe("POST /api/inquiries", () => {
  beforeEach(() => {
    mocks.create.mockReset().mockResolvedValue({ id: 1 });
    mocks.getPayload.mockReset().mockResolvedValue({ create: mocks.create });
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("saves a valid inquiry and returns ok:true only after the create succeeds", async () => {
    const response = await POST(makeRequest(validBody));
    const json = await response.json();

    expect(response.status).toBe(201);
    expect(json).toEqual({ ok: true });
    expect(mocks.create).toHaveBeenCalledTimes(1);
    expect(mocks.create).toHaveBeenCalledWith({
      collection: "inquiries",
      data: expect.objectContaining({
        name: "Anna Weber",
        company: "Nordic Home GmbH",
        email: "anna@example.de",
        country: "Germany",
        interest: "Glass Storage Jars (ST)",
        models: "ST-012",
        quantity: "5,000 pcs",
        product: "Glass Storage Jars (ST) | ST-012",
        language: "en",
        message: "Please confirm specifications.",
        status: "new",
        sourcePage: "homepage",
      }),
      overrideAccess: true,
    });
  });

  it("rejects missing required fields before touching the database", async () => {
    const response = await POST(makeRequest({ name: "Anna", email: "", message: "" }));
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.ok).toBe(false);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("rejects an invalid email", async () => {
    const response = await POST(makeRequest({ ...validBody, email: "invalid" }));
    expect(response.status).toBe(400);
    expect((await response.json()).ok).toBe(false);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("returns 400 for malformed JSON", async () => {
    const response = await POST(makeRequest("{not-json"));
    expect(response.status).toBe(400);
    expect((await response.json()).ok).toBe(false);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("limits repeated inquiries by the trusted x-real-ip header", async () => {
    const responses = [];
    for (let index = 0; index < 6; index += 1) {
      responses.push(await POST(makeRequest(validBody, { "x-real-ip": "198.51.100.71" })));
    }
    expect(responses.slice(0, 5).every((response) => response.status === 201)).toBe(true);
    expect(responses[5].status).toBe(429);
    expect(responses[5].headers.get("retry-after")).toBe("600");
  });

  it("does not trust an unsanitized x-forwarded-for header as a client identity", async () => {
    const response = await POST(
      makeRequest(validBody, { "x-forwarded-for": "198.51.100.72" }),
    );
    expect(response.status).toBe(201);
  });

  it("returns ok:false with 500 when the database write fails", async () => {
    mocks.create.mockRejectedValueOnce(new Error("database unavailable"));
    const response = await POST(makeRequest(validBody));
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json).toEqual({ ok: false, error: "Unable to save inquiry" });
  });
});
