import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { ModelDetail } from "@/components/ModelDetail";
import { CATALOG_COLLECTIONS, modelsForCollection } from "@/lib/catalog";
import type { ModelImageAsset } from "@/lib/site-content";

const wkImage: ModelImageAsset = {
  image: { url: "/api/media/file/wk-017.webp", width: 800, height: 600 },
  alt: { en: "WK-017 product photo", zh: "WK-017 产品图" },
  caption: { en: "Factory-supplied product photo.", zh: "工厂提供的产品图片。" },
};

function ZhHarness() {
  const { setLang } = useLanguage();
  return (
    <>
      <button type="button" onClick={() => setLang("zh")}>
        zh
      </button>
      <ModelDetail code="WK-017" modelImage={wkImage} />
    </>
  );
}

describe("ModelDetail", () => {
  it("renders one model with honest specification placeholders and inquiry link", () => {
    render(
      <LanguageProvider>
        <ModelDetail code="SC-001" />
      </LanguageProvider>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Single-Wall Glass Cups" })).toBeInTheDocument();
    expect(screen.getAllByText(/SC-001/).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Confirmed on inquiry").length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: "Inquire about this model" })).toHaveAttribute(
      "href",
      "/contact?product=SC-001",
    );
    expect(screen.queryByText(/Storage Tank/i)).not.toBeInTheDocument();
    expect(
      screen.getByText("Product image for this model has not been uploaded yet."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: "Product image for model SC-001" })).not.toBeInTheDocument();

    const scModels = modelsForCollection(CATALOG_COLLECTIONS[0]);
    for (const code of scModels.filter((item) => item !== "SC-001")) {
      expect(screen.getByRole("link", { name: new RegExp(`^${code} — `) })).toBeInTheDocument();
    }
    expect(screen.queryByRole("link", { name: /^SC-001 — / })).not.toBeInTheDocument();
  });

  it("renders the configured model image below the dark visual panel", () => {
    const { container } = render(
      <LanguageProvider>
        <ModelDetail
          code="SC-001"
          modelImage={{
            image: { url: "/api/media/file/sc-001.webp", width: 800, height: 600 },
            alt: { en: "SC-001 product photo", zh: "SC-001 产品图" },
            caption: { en: "Factory-supplied product photo.", zh: "工厂提供的产品图片。" },
          }}
        />
      </LanguageProvider>,
    );

    const visualColumn = container.querySelector(".model-visual-column");
    expect(visualColumn?.firstElementChild).toHaveClass("model-visual");
    const image = container.querySelector("img.model-product-photo");
    expect(image).toHaveAttribute("src", "/api/media/file/sc-001.webp");
    expect(image).toHaveAttribute("alt", "SC-001 product photo");
    expect(screen.getByText("Factory-supplied product photo.")).toBeInTheDocument();
    expect(
      screen.queryByText("Product image for this model has not been uploaded yet."),
    ).not.toBeInTheDocument();
  });

  it("switches to Chinese", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <LanguageProvider>
        <ZhHarness />
      </LanguageProvider>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Glass Kettles / Pitchers" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Inquire about this model" })).toBeInTheDocument();
    expect(container.querySelector("img.model-product-photo")).toHaveAttribute(
      "alt",
      "WK-017 product photo",
    );

    await user.click(screen.getByRole("button", { name: "zh" }));
    expect(screen.getByRole("heading", { level: 1, name: "玻璃水壶 / 冷水壶" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "咨询此型号" })).toHaveAttribute(
      "href",
      "/contact?product=WK-017",
    );
    expect(container.querySelector("img.model-product-photo")).toHaveAttribute(
      "alt",
      "WK-017 产品图",
    );
    expect(screen.getByText("工厂提供的产品图片。")).toBeInTheDocument();
  });
});
