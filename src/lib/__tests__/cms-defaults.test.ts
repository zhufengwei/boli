import { describe, expect, it } from "vitest";
import {
  aboutPageDefaults,
  factoryPageDefaults,
  fillMissingDefaults,
  qualityPageDefaults,
} from "@/lib/cms-defaults";
import { mapAboutPage, mapFactoryPage, mapQualityPage } from "@/lib/cms-mappers";
import { dictionaries } from "@/lib/i18n";
import { mergeDictionary } from "@/lib/site-content";

describe("CMS default page seeding", () => {
  it.each(["en", "zh"] as const)(
    "factory, quality and about defaults map back to the built-in %s content",
    (lang) => {
      const base = dictionaries[lang];
      const factoryOverride = mapFactoryPage(factoryPageDefaults(lang));
      const qualityOverride = mapQualityPage(qualityPageDefaults(lang));
      const aboutOverride = mapAboutPage(aboutPageDefaults(lang));

      expect(mergeDictionary(base, factoryOverride).factoryPage).toMatchObject(base.factoryPage);
      expect(mergeDictionary(base, qualityOverride).qualityPage).toMatchObject(base.qualityPage);
      expect(mergeDictionary(base, aboutOverride).aboutPage).toMatchObject(base.aboutPage);
    },
  );

  it("fills only missing fields and preserves existing CMS values and row ids", () => {
    const defaults = {
      hero: {
        kicker: "Default kicker",
        title: "Default title",
        heroFacts: [
          { label: "Label 1", value: "Value 1" },
          { label: "Label 2", value: "Value 2" },
        ],
      },
    };
    const existing = {
      hero: {
        kicker: "111",
        title: "  ",
        heroFacts: [
          { id: "row-a", label: "", value: "Existing value" },
          { id: "row-b", label: "Existing label", value: null },
        ],
      },
    };

    const merged = fillMissingDefaults(defaults, existing);

    expect(merged.hero.kicker).toBe("111");
    expect(merged.hero.title).toBe("Default title");
    expect(merged.hero.heroFacts).toEqual([
      { id: "row-a", label: "Label 1", value: "Existing value" },
      { id: "row-b", label: "Existing label", value: "Value 2" },
    ]);
  });

  it("keeps a customized array when its length differs from the defaults", () => {
    const defaults = [{ title: "Default", body: "Default body" }];
    const existing = [{ id: "custom-1", title: "Custom", body: "Custom body" }, { id: "custom-2", title: "Second", body: "Second body" }];

    expect(fillMissingDefaults(defaults, existing)).toEqual(existing);
  });
});
