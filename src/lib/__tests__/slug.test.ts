import { describe, expect, it } from "vitest";
import { autoSlugFromName, autoSlugFromTitle, slugify } from "@/lib/slug";

type HookArgs = Parameters<typeof autoSlugFromName>[0];

function runHook(value: unknown, name: unknown, sourceField = "name") {
  return autoSlugFromName({
    value,
    siblingData: { [sourceField]: name },
    data: { [sourceField]: name },
  } as unknown as HookArgs);
}

describe("slug generation", () => {
  it("converts Chinese, English and mixed names into URL-safe slugs", () => {
    expect(slugify("冷水壶")).toBe("leng-shui-hu");
    expect(slugify("Cold Water Pitcher")).toBe("cold-water-pitcher");
    expect(slugify("  Café  glass!!  ")).toBe("cafe-glass");
    expect(slugify("d'f'd")).toBe("d-f-d");
    expect(slugify("   ")).toBe("");
  });

  it("keeps a provided slug normalized and falls back to the name when empty", () => {
    expect(runHook("Custom Slug!", "冷水壶")).toBe("custom-slug");
    expect(runHook("", "双层玻璃杯")).toBe("shuang-ceng-bo-li-bei");
    expect(runHook(undefined, "Cold Water Pitcher")).toBe("cold-water-pitcher");
    expect(runHook("", "About Us")).toBe("about-us");
    const titleHook = autoSlugFromTitle({
      value: "",
      siblingData: { title: "Quality Control" },
      data: { title: "Quality Control" },
    } as unknown as HookArgs);
    expect(titleHook).toBe("quality-control");
    expect(runHook("", "")).toBe("");
  });
});
