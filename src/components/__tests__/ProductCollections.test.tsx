import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProductCollections } from "@/components/home/ProductCollections";
import { LanguageProvider } from "@/components/LanguageProvider";
import type { CmsProduct, SiteSeries } from "@/lib/site-content";

const series: SiteSeries = {
  en: [
    {
      id: "new",
      docId: "7",
      code: "NEW",
      name: "CMS Series",
      description: "Series description from CMS",
    },
  ],
  zh: [
    {
      id: "new",
      docId: "7",
      code: "NEW",
      name: "后台系列",
      description: "后台填写的系列描述",
    },
  ],
};

const product: CmsProduct = {
  id: "2",
  name: "KBS-1",
  slug: "kbs-1",
  featured: false,
  summary: "Product summary from CMS",
  seriesId: "7",
  heroImage: { url: "/api/media/file/kbs-1.png" },
  gallery: [],
  styles: [],
};

describe("product series blocks", () => {
  it("renders published CMS products inside their assigned product series block", () => {
    render(
      <LanguageProvider series={series}>
        <ProductCollections products={[product]} />
      </LanguageProvider>,
    );

    expect(screen.getByRole("heading", { level: 3, name: "CMS Series" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "1 collection. 1 catalog model." })).toBeInTheDocument();
    expect(screen.getByText("Series description from CMS")).toBeInTheDocument();
    expect(screen.getByText("Product summary from CMS")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "KBS-1" })).toHaveAttribute(
      "src",
      "/api/media/file/kbs-1.png",
    );
    const links = screen.getAllByRole("link", { name: "KBS-1" });
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link).toHaveAttribute("href", "/products/kbs-1");
    }
    expect(
      screen.queryByText("Model codes for this collection are available on inquiry."),
    ).not.toBeInTheDocument();
  });

  it("shows an honest empty state when no product series are published", () => {
    render(
      <LanguageProvider series={{ en: [], zh: [] }}>
        <ProductCollections />
      </LanguageProvider>,
    );

    expect(screen.getByRole("heading", { level: 2, name: "Product catalog" })).toBeInTheDocument();
    expect(
      screen.getByText(
        "Product series are managed in the CMS. Series and products enabled there will appear here.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("No product series are currently published.")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 3 })).not.toBeInTheDocument();
  });
});
