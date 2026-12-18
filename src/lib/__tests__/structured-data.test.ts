import { describe, expect, it } from "vitest";
import { dictionaries } from "@/lib/i18n";
import { mergeDictionary } from "@/lib/site-content";
import { buildOrganizationJsonLd, serializeJsonLd } from "@/lib/structured-data";

describe("Organization JSON-LD", () => {
  it("builds default organization data from the English dictionary", () => {
    const data = buildOrganizationJsonLd({
      t: dictionaries.en,
      assets: { logo: { url: "/api/media/file/logo.png", alt: "Logo", public: true } },
      siteUrl: "https://www.example.com/",
    });

    expect(data).toEqual({
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "ZHUCHENG XINTYIYUAN GLASS PRODUCTS CO., LTD",
      alternateName: "诸城市鑫亿源玻璃科技有限公司",
      url: "https://www.example.com",
      description: dictionaries.en.meta.description,
      logo: "https://www.example.com/api/media/file/logo.png",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Zhucheng City, Weifang, Shandong, China",
      },
      knowsAbout: "High-borosilicate household glassware and laboratory glassware",
    });
    expect(data?.contactPoint).toBeUndefined();
  });

  it("omits a logo unless the media asset is explicitly public", () => {
    const data = buildOrganizationJsonLd({
      t: dictionaries.en,
      assets: { logo: { url: "/api/media/file/private-logo.png", alt: "Private logo", public: false } },
      siteUrl: "https://www.example.com",
    });

    expect(data?.logo).toBeUndefined();
  });

  it("includes public contact points and CMS overrides when present", () => {
    const t = mergeDictionary(dictionaries.en, {
      meta: { description: "Updated description" },
      contact: {
        email: "sales@example.com",
        phone: "+86 000 0000",
        address: "Updated address",
      },
      brand: { wordmark: "Brand" },
    });

    const data = buildOrganizationJsonLd({
      t,
      assets: {},
      siteUrl: "https://www.example.com",
    });

    expect(data).toMatchObject({
      name: "ZHUCHENG XINTYIYUAN GLASS PRODUCTS CO., LTD",
      description: "Updated description",
      address: { "@type": "PostalAddress", streetAddress: "Updated address" },
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "sales",
        email: "sales@example.com",
        telephone: "+86 000 0000",
        availableLanguage: ["English", "Chinese"],
      },
    });
    expect(data?.logo).toBeUndefined();
  });

  it("falls back to WhatsApp when no phone is configured", () => {
    const t = mergeDictionary(dictionaries.en, {
      contact: { email: "", phone: "", whatsapp: "+86 111 1111" },
    });
    const data = buildOrganizationJsonLd({ t, assets: {}, siteUrl: "https://www.example.com" });
    expect(data?.contactPoint).toEqual({
      "@type": "ContactPoint",
      contactType: "sales",
      telephone: "+86 111 1111",
      availableLanguage: ["English", "Chinese"],
    });
  });

  it("returns null for an invalid site URL", () => {
    expect(
      buildOrganizationJsonLd({ t: dictionaries.en, assets: {}, siteUrl: "javascript:alert(1)" }),
    ).toBeNull();
  });

  it("serializes JSON-LD safely for inline script tags", () => {
    const serialized = serializeJsonLd({
      name: "Example </script><script>alert(1)</script>",
      separator: "\u2028\u2029",
    });
    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script>");
    expect(serialized).toContain("\\u2028");
    expect(serialized).toContain("\\u2029");
    expect(JSON.parse(serialized)).toEqual({
      name: "Example </script><script>alert(1)</script>",
      separator: "\u2028\u2029",
    });
  });
});
