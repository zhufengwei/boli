import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ create: vi.fn(), getPayload: vi.fn() }));
vi.mock("payload", () => ({ getPayload: mocks.getPayload }));

import { POST } from "../inquiries/route";

describe("inquiry request stream limits", () => {
  it("rejects an oversized chunked request before parsing or writing", async () => {
    mocks.create.mockReset();
    mocks.getPayload.mockReset();
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode("x".repeat(20_001)));
        controller.close();
      },
    });
    const request = new Request("http://localhost/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-real-ip": "198.51.100.250" },
      body: stream,
      duplex: "half",
    } as RequestInit & { duplex: "half" });
    const response = await POST(request);
    expect(response.status).toBe(413);
    expect(mocks.getPayload).not.toHaveBeenCalled();
  });

  it("rate limits requests that arrive without a trusted client IP", async () => {
    mocks.create.mockReset().mockResolvedValue({ id: 1 });
    mocks.getPayload.mockReset().mockResolvedValue({ create: mocks.create });
    const body = { name: "Anna Weber", email: "anna@example.de", message: "Please contact me." };
    const responses = [];
    for (let index = 0; index < 6; index += 1) {
      responses.push(await POST(new Request("http://localhost/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })));
    }
    expect(responses.slice(0, 5).every((response) => response.status === 201)).toBe(true);
    expect(responses[5].status).toBe(429);
  });
});
