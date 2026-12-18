import { describe, expect, it } from "vitest";
import { Inquiries } from "../Inquiries";

describe("Inquiries collection access", () => {
  it("blocks anonymous direct creation", async () => {
    const create = Inquiries.access?.create;
    expect(typeof create).toBe("function");
    await expect((create as (args: unknown) => unknown)({ req: { user: null } })).resolves.toBe(false);
  });

  it("allows authenticated administrators to create inquiries in the CMS", async () => {
    const create = Inquiries.access?.create;
    expect(typeof create).toBe("function");
    await expect((create as (args: unknown) => unknown)({ req: { user: { id: "admin-1" } } })).resolves.toBe(true);
  });
});
