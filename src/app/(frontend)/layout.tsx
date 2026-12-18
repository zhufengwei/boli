import type { Metadata } from "next";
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

  return (
    <html lang="en">
      <body>
        <LanguageProvider content={content} assets={assets} series={series}>
          <Header />
          <main id="main-content">{children}</main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
