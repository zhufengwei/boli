import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CmsProductDetail } from "@/components/CmsProductDetail";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import type { CmsProduct } from "@/lib/site-content";

const product: CmsProduct = {
  id: "2",
  name: "KBS-1",
  slug: "kbs-1",
  featured: true,
  summary: "Cold water pitcher for table service.",
  seriesName: "冷水壶",
  heroImage: { url: "/api/media/file/kbs-1.png", width: 800, height: 600, alt: "KBS-1 hero" },
  gallery: [
    { image: { url: "/api/media/file/kbs-1-gallery.png" }, alt: "KBS-1 gallery" },
  ],
  styles: [
    {
      name: "Clear",
      code: "KBS-1-A",
      description: "Clear glass style",
      image: { url: "/api/media/file/kbs-1-clear.png", alt: "KBS-1 Clear style" },
    },
    { name: "Amber", code: "KBS-1-B" },
  ],
  material: "High-borosilicate glass",
  capacity: "1 L",
  customization: "OEM/ODM",
};

describe("CMS featured products", () => {
  it("renders published and featured CMS products on the homepage", () => {
    render(
      <LanguageProvider>
        <FeaturedProducts products={[product]} />
      </LanguageProvider>,
    );

    expect(screen.getByRole("heading", { name: "Selected products from our catalog." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "KBS-1" })).toBeInTheDocument();
    expect(screen.getByText("冷水壶")).toBeInTheDocument();
    expect(screen.getByText("Cold water pitcher for table service.")).toBeInTheDocument();

    const image = screen.getByRole("img", { name: "KBS-1 hero" });
    expect(image).toHaveAttribute("src", "/api/media/file/kbs-1.png");

    const links = screen.getAllByRole("link", { name: /KBS-1|View product/i });
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link).toHaveAttribute("href", "/products/kbs-1");
    }
  });

  it("renders nothing when there are no featured products", () => {
    const { container } = render(
      <LanguageProvider>
        <FeaturedProducts products={[]} />
      </LanguageProvider>,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("renders a CMS product detail page with specs, gallery and inquiry link", async () => {
    const user = userEvent.setup();
    function DetailHarness() {
      const { setLang } = useLanguage();
      return (
        <>
          <button type="button" onClick={() => setLang("zh")}>
            zh
          </button>
          <CmsProductDetail product={product} />
        </>
      );
    }

    render(
      <LanguageProvider>
        <DetailHarness />
      </LanguageProvider>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "KBS-1" })).toBeInTheDocument();
    expect(screen.getByText("Cold water pitcher for table service.")).toBeInTheDocument();
    expect(screen.getAllByText("冷水壶").length).toBeGreaterThan(0);
    expect(screen.getByText("High-borosilicate glass")).toBeInTheDocument();
    expect(screen.getByText("1 L")).toBeInTheDocument();
    expect(screen.getByText("OEM/ODM")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "KBS-1 gallery" })).toHaveAttribute(
      "src",
      "/api/media/file/kbs-1-gallery.png",
    );
    expect(screen.getByRole("heading", { name: "Styles" })).toBeInTheDocument();
    expect(screen.getByText("Clear")).toBeInTheDocument();
    expect(screen.getByText("KBS-1-A")).toBeInTheDocument();
    expect(screen.getByText("Amber")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "KBS-1 Clear style" })).toHaveAttribute(
      "src",
      "/api/media/file/kbs-1-clear.png",
    );
    expect(screen.getByRole("link", { name: "Inquire about this product" })).toHaveAttribute(
      "href",
      "/contact?product=KBS-1",
    );

    await user.click(screen.getByRole("button", { name: "zh" }));
    expect(screen.getByRole("link", { name: "咨询此产品" })).toHaveAttribute(
      "href",
      "/contact?product=KBS-1",
    );
    expect(screen.getByRole("heading", { name: "产品信息" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "款式" })).toBeInTheDocument();
  });
});
