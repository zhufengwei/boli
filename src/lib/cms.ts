import { cache } from "react";
import { getPayload } from "payload";
import config from "@payload-config";
import { extractSiteAssets, mapHomepage, mapSiteSettings } from "./cms-mappers";
import { EMPTY_SITE_DATA, mergeOverrides, type SiteData } from "./site-content";
import type { Language } from "./i18n";

type RawDoc = Record<string, unknown>;

async function loadSiteData(): Promise<SiteData> {
  try {
    const payload = await getPayload({ config });

    const [settingsEn, settingsZh, homepageEn, homepageZh] = await Promise.all([
      payload.findGlobal({
        slug: "site-settings",
        locale: "en",
        fallbackLocale: false,
        depth: 1,
      }),
      payload.findGlobal({
        slug: "site-settings",
        locale: "zh",
        fallbackLocale: false,
        depth: 1,
      }),
      payload.findGlobal({
        slug: "homepage",
        locale: "en",
        fallbackLocale: false,
        depth: 1,
      }),
      payload.findGlobal({
        slug: "homepage",
        locale: "zh",
        fallbackLocale: false,
        depth: 1,
      }),
    ]);

    const buildOverride = (lang: Language, settings: unknown, homepage: unknown) =>
      mergeOverrides(mapSiteSettings(settings as RawDoc, lang), mapHomepage(homepage as RawDoc));

    return {
      content: {
        en: buildOverride("en", settingsEn, homepageEn),
        zh: buildOverride("zh", settingsZh, homepageZh),
      },
      assets: extractSiteAssets(settingsEn as RawDoc, homepageEn as RawDoc),
    };
  } catch (error) {
    console.warn("Unable to load CMS site content; falling back to built-in content.", error);
    return EMPTY_SITE_DATA;
  }
}

export const getSiteData = cache(loadSiteData);
