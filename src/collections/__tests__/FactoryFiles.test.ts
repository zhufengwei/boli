import { describe, expect, it } from "vitest";
import { FactoryFiles } from "../FactoryFiles";

describe("FactoryFiles public read access", () => {
  const read = FactoryFiles.access?.read as (args: { req: { user: unknown } }) => unknown;

  it("restricts anonymous file reads to explicitly public records", () => {
    expect(read({ req: { user: null } })).toEqual({ public: { equals: true } });
  });

  it("allows authenticated CMS users to read factory files", () => {
    expect(read({ req: { user: { id: "admin-1" } } })).toBe(true);
  });

  it("keeps the public flag disabled by default", () => {
    const publicField = FactoryFiles.fields?.find(
      (field) => "name" in field && field.name === "public",
    ) as unknown as { defaultValue?: unknown } | undefined;
    expect(publicField?.defaultValue).toBe(false);
  });
});
