import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HomePage } from "@/components/home/HomePage";
import { LanguageProvider } from "@/components/LanguageProvider";
import type { SiteAssets, SiteContent } from "@/lib/site-content";

const cmsContent: SiteContent = {
  en: {
    brand: { wordmark: "CMS BRAND" },
    hero: {
      title: "CMS Hero Title",
      visualAria: "CMS hero alt",
      visualCaption: "CMS hero caption",
    },
    catalog: {
      collections: {
        sc: { imageAlt: "CMS SC image alt" },
      },
    },
    contact: {
      address: "CMS Address Street",
      email: "sales@example.com",
      phone: "+1 555 0100",
      whatsapp: "+1 555 0199",
    },
    footer: {
      companyNameZh: "CMS 中文公司",
      companyNameEn: "CMS ENGLISH COMPANY",
    },
  },
  zh: {
    hero: { title: "中文 CMS 标题" },
    brand: { wordmark: "CMS 中文品牌" },
  },
};

const cmsAssets: SiteAssets = {
  logo: { url: "/api/media/file/logo.png" },
  hero: { url: "/api/media/file/hero.webp", width: 1152, height: 864 },
  collections: {
    sc: { url: "/api/media/file/sc.webp", width: 1152, height: 864 },
  },
  factory: { url: "/api/media/file/factory.webp", width: 1600, height: 1000 },
  route: { url: "/api/media/file/route.webp", width: 1152, height: 864 },
};

function renderCmsSite() {
  return render(
    <LanguageProvider content={cmsContent} assets={cmsAssets}>
      <Header />
      <main id="main-content">
        <HomePage />
      </main>
      <Footer />
    </LanguageProvider>,
  );
}

describe("CMS-driven homepage and site chrome", () => {
  it("renders CMS text and uploaded images in place of default visuals", () => {
    const { container } = renderCmsSite();

    expect(screen.getByRole("heading", { level: 1, name: "CMS Hero Title" })).toBeInTheDocument();
    expect(screen.getByText("CMS hero caption")).toBeInTheDocument();

    const heroImage = container.querySelector("img.hero-photo");
    expect(heroImage).toHaveAttribute("src", "/api/media/file/hero.webp");
    expect(heroImage).toHaveAttribute("alt", "CMS hero alt");

    const collectionImages = container.querySelectorAll("img.collection-photo");
    expect(collectionImages).toHaveLength(1);
    expect(collectionImages[0]).toHaveAttribute("src", "/api/media/file/sc.webp");
    expect(collectionImages[0]).toHaveAttribute("alt", "CMS SC image alt");

    expect(container.querySelector("img.factory-photo")).toHaveAttribute(
      "src",
      "/api/media/file/factory.webp",
    );
    expect(container.querySelector("img.route-photo")).toHaveAttribute(
      "src",
      "/api/media/file/route.webp",
    );

    const logos = container.querySelectorAll("img.brand-logo");
    expect(logos).toHaveLength(2);
    expect(logos[0]).toHaveAttribute("src", "/api/media/file/logo.png");

    expect(screen.getByRole("link", { name: "sales@example.com" })).toHaveAttribute(
      "href",
      "mailto:sales@example.com",
    );
    expect(screen.getByRole("link", { name: "+1 555 0100" })).toHaveAttribute(
      "href",
      "tel:+15550100",
    );
    expect(screen.getByText("+1 555 0199")).toBeInTheDocument();
    expect(screen.getAllByText("CMS Address Street").length).toBeGreaterThan(0);
  });

  it("switches CMS text to the Chinese locale content", async () => {
    const user = userEvent.setup();
    renderCmsSite();

    await user.click(screen.getByRole("button", { name: "中文" }));

    await waitFor(() =>
      expect(screen.getByRole("heading", { level: 1, name: "中文 CMS 标题" })).toBeInTheDocument(),
    );
    expect(screen.getAllByText("CMS 中文品牌").length).toBeGreaterThan(0);
  });
});
