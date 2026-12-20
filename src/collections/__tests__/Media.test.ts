import { describe, expect, it } from "vitest";
import { Media } from "../Media";

describe("Media public read access", () => {
  const read = Media.access?.read as (args: { req: { user: unknown } }) => unknown;

  it("does not expose legacy media without an explicit public flag", () => {
    expect(read({ req: { user: null } })).toEqual({ public: { equals: true } });
  });

  it("allows authenticated CMS users to read media", () => {
    expect(read({ req: { user: { id: "admin-1" } } })).toBe(true);
  });

  it("keeps newly uploaded media private by default", () => {
    const publicField = Media.fields?.find(
      (field) => "name" in field && field.name === "public",
    ) as unknown as { defaultValue?: unknown } | undefined;
    expect(publicField?.defaultValue).toBe(false);
  });
});
