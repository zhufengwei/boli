import { describe, expect, it } from "vitest";
import { Users } from "../Users";

describe("Users collection access", () => {
  const create = Users.access?.create as (args: { req: { user: unknown } }) => unknown;
  const read = Users.access?.read as (args: { req: { user: { id: string } | null } }) => unknown;
  const update = Users.access?.update as (args: { req: { user: { id: string } | null } }) => unknown;
  const remove = Users.access?.delete as (args: { req: { user: unknown } }) => unknown;

  it("denies account creation even to an authenticated CMS user", () => {
    expect(create({ req: { user: { id: "admin-1" } } })).toBe(false);
  });

  it("denies anonymous account creation", () => {
    expect(create({ req: { user: null } })).toBe(false);
  });

  it("limits account reads to the current user's own record", () => {
    expect(read({ req: { user: { id: "admin-1" } } })).toEqual({
      id: { equals: "admin-1" },
    });
    expect(read({ req: { user: null } })).toBe(false);
  });

  it("limits account updates to the current user's own record", () => {
    expect(update({ req: { user: { id: "admin-1" } } })).toEqual({
      id: { equals: "admin-1" },
    });
    expect(update({ req: { user: null } })).toBe(false);
  });

  it("denies user deletion", () => {
    expect(remove({ req: { user: { id: "admin-1" } } })).toBe(false);
    expect(remove({ req: { user: null } })).toBe(false);
  });
});
