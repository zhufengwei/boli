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

export const metadata: Metadata = {
  title: {
    default: "Xintyiyuan Glass — High-Borosilicate Glassware Manufacturer",
    template: "%s | Xintyiyuan Glass",
  },
  description:
    "Zhucheng Xintyiyuan Glass Products Co., Ltd. manufactures high-borosilicate household glassware and laboratory glassware in Zhucheng, Shandong, near Qingdao Port. OEM/ODM, custom sampling and small-batch trial production.",
};

export default function FrontendLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>
          <Header />
          <main id="main-content">{children}</main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
