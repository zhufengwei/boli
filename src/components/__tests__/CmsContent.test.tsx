import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HomePage } from "@/components/home/HomePage";
import { LanguageProvider } from "@/components/LanguageProvider";
import type { SiteAssets, SiteContent, SiteSeries } from "@/lib/site-content";

const cmsContent: SiteContent = {
  en: {
    brand: { wordmark: "CMS BRAND" },
    hero: {
      title: "CMS Hero Title",
      visualAria: "CMS hero alt",
      visualCaption: "CMS hero caption",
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

const cmsSeries: SiteSeries = {
  en: [
    {
      id: "sc",
      code: "SC",
      name: "CMS Single-Wall Cups",
      description: "CMS cups description",
      imageAlt: "CMS SC image alt",
      image: { url: "/api/media/file/sc.webp", width: 1152, height: 864 },
    },
    {
      id: "new-1",
      code: "NEW-1",
      name: "New Collection",
      description: "New collection description",
    },
  ],
  zh: [
    {
      id: "sc",
      code: "SC",
      name: "CMS 单层玻璃杯",
      description: "CMS 中文系列描述",
      imageAlt: "CMS 中文系列图片",
      image: { url: "/api/media/file/sc.webp", width: 1152, height: 864 },
    },
    {
      id: "new-1",
      code: "NEW-1",
      name: "新增系列",
      description: "新增系列描述",
    },
  ],
};

const cmsAssets: SiteAssets = {
  logo: { url: "/api/media/file/logo.png" },
  hero: { url: "/api/media/file/hero.webp", width: 1152, height: 864 },
  factory: { url: "/api/media/file/factory.webp", width: 1600, height: 1000 },
  route: { url: "/api/media/file/route.webp", width: 1152, height: 864 },
};

function renderCmsSite() {
  return render(
    <LanguageProvider content={cmsContent} assets={cmsAssets} series={cmsSeries}>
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
    expect(screen.getByRole("heading", { name: "2 collections. 30 catalog models." })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explore 30 models" })).toHaveAttribute("href", "#products");
    expect(screen.getByText("product collections").nextElementSibling).toHaveTextContent("2");
    expect(screen.getByText("catalog models").nextElementSibling).toHaveTextContent("30");

    const heroImage = container.querySelector("img.hero-photo");
    expect(heroImage).toHaveAttribute("src", "/api/media/file/hero.webp");
    expect(heroImage).toHaveAttribute("alt", "CMS hero alt");

    const collectionImages = container.querySelectorAll("img.collection-photo");
    expect(collectionImages).toHaveLength(1);
    expect(collectionImages[0]).toHaveAttribute("src", "/api/media/file/sc.webp");
    expect(collectionImages[0]).toHaveAttribute("alt", "CMS SC image alt");

    expect(
      screen.getByRole("heading", { level: 3, name: "CMS Single-Wall Cups" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "New Collection" })).toBeInTheDocument();
    expect(container.querySelector("#collection-new-1")).not.toBeNull();
    expect(screen.getByText("New collection description")).toBeInTheDocument();
    expect(
      screen.getByText("Model codes for this collection are available on inquiry."),
    ).toBeInTheDocument();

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

  it("renders multiple hero slides as a carousel with manual controls and captions", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <LanguageProvider
        content={cmsContent}
        assets={{
          ...cmsAssets,
          hero: undefined,
          heroSlides: [
            {
              id: "1",
              image: { url: "/api/media/file/hero-1.webp" },
              alt: "First slide alt",
              caption: "First slide caption",
            },
            {
              id: "2",
              image: { url: "/api/media/file/hero-2.webp" },
              alt: "Second slide alt",
              caption: "Second slide caption",
            },
          ],
        }}
        series={cmsSeries}
      >
        <HomePage />
      </LanguageProvider>,
    );

    const slides = container.querySelectorAll(".hero-slide");
    expect(slides).toHaveLength(2);
    expect(slides[0]).toHaveClass("is-active");
    expect(slides[1]).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("First slide caption")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next image" }));
    expect(slides[1]).toHaveClass("is-active");
    expect(screen.getByText("Second slide caption")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Previous image" }));
    expect(slides[0]).toHaveClass("is-active");

    await user.click(screen.getByRole("button", { name: "Go to image 2" }));
    expect(slides[1]).toHaveClass("is-active");
    expect(screen.getByRole("button", { name: "Go to image 2" })).toHaveAttribute(
      "aria-current",
      "true",
    );
  });

  it("auto-advances hero carousel slides after the interval", () => {
    vi.useFakeTimers();
    try {
      const { container } = render(
        <LanguageProvider
          content={cmsContent}
          assets={{
            ...cmsAssets,
            hero: undefined,
            heroSlides: [
              { id: "1", image: { url: "/api/media/file/hero-1.webp" } },
              { id: "2", image: { url: "/api/media/file/hero-2.webp" } },
            ],
          }}
          series={cmsSeries}
        >
          <HomePage />
        </LanguageProvider>,
      );

      const slides = container.querySelectorAll(".hero-slide");
      expect(slides[0]).toHaveClass("is-active");

      act(() => {
        vi.advanceTimersByTime(5000);
      });

      expect(slides[1]).toHaveClass("is-active");
    } finally {
      vi.useRealTimers();
    }
  });

  it("switches CMS text to the Chinese locale content", async () => {
    const user = userEvent.setup();
    renderCmsSite();

    await user.click(screen.getByRole("button", { name: "中文" }));

    await waitFor(() =>
      expect(screen.getByRole("heading", { level: 1, name: "中文 CMS 标题" })).toBeInTheDocument(),
    );
    expect(screen.getAllByText("CMS 中文品牌").length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { level: 3, name: "CMS 单层玻璃杯" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "新增系列" })).toBeInTheDocument();
    expect(screen.getByText("新增系列描述")).toBeInTheDocument();
    expect(screen.getByText("2 大系列，30 个目录型号。")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "查看 30 个型号" })).toBeInTheDocument();
    expect(screen.getByText("大产品系列").nextElementSibling).toHaveTextContent("2");
  });
});
