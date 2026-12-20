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
});
