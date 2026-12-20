import { describe, expect, it } from "vitest";
import { Users } from "../Users";

describe("Users collection access", () => {
  const operations = ["create", "read", "update", "delete"] as const;

  it.each(operations)("blocks anonymous %s access", async (operation) => {
    const access = Users.access?.[operation];
    expect(typeof access).toBe("function");
    expect(await (access as (args: { req: { user: unknown } }) => unknown)({ req: { user: null } })).toBe(false);
  });

  it.each(operations)("allows authenticated CMS users to %s", async (operation) => {
    const access = Users.access?.[operation];
    expect(typeof access).toBe("function");
    expect(await (access as (args: { req: { user: unknown } }) => unknown)({ req: { user: { id: "admin-1" } } })).toBe(true);
  });
});
