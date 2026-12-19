import type { Metadata } from "next";
import { headers } from "next/headers";
import "@fontsource-variable/newsreader/index.css";
import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "../globals.css";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LanguageProvider } from "@/components/LanguageProvider";
import { getSiteData } from "@/lib/cms";
import { dictionaries } from "@/lib/i18n";
import { mergeDictionary } from "@/lib/site-content";
import { requestOriginFromHeaders, resolveSiteUrl } from "@/lib/site-url";
import { buildOrganizationJsonLd, serializeJsonLd } from "@/lib/structured-data";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { content } = await getSiteData();
  const t = mergeDictionary(dictionaries.en, content.en);
  return {
    title: {
      default: t.meta.title,
      template: `%s | ${t.brand.wordmark}`,
    },
    description: t.meta.description,
  };
}

export default async function FrontendLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { content, assets, series } = await getSiteData();
  const t = mergeDictionary(dictionaries.en, content.en);
  const headerList = await headers();
  const requestOrigin = requestOriginFromHeaders((name) => headerList.get(name));
  const siteUrl = resolveSiteUrl({
    envUrl: process.env.NEXT_PUBLIC_SERVER_URL,
    requestOrigin,
  });
  const organizationJsonLd = siteUrl
    ? buildOrganizationJsonLd({ t, assets, siteUrl })
    : null;

  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        {organizationJsonLd && (
          <script
            type="application/ld+json"
            data-testid="organization-json-ld"
            dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationJsonLd) }}
          />
        )}
        <LanguageProvider content={content} assets={assets} series={series}>
          <Header />
          <main id="main-content">{children}</main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
