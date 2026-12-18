import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { ModelDetail } from "@/components/ModelDetail";
import { CATALOG_COLLECTIONS, modelsForCollection } from "@/lib/catalog";

function ZhHarness() {
  const { setLang } = useLanguage();
  return (
    <>
      <button type="button" onClick={() => setLang("zh")}>
        zh
      </button>
      <ModelDetail code="WK-017" />
    </>
  );
}

describe("ModelDetail", () => {
  it("renders one model with honest specification placeholders and inquiry link", () => {
    const { container } = render(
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
    expect(container.querySelector("img.model-product-photo")).toBeNull();
    expect(
      screen.queryByText("Product image for this model has not been uploaded yet."),
    ).not.toBeInTheDocument();

    const scModels = modelsForCollection(CATALOG_COLLECTIONS[0]);
    for (const code of scModels.filter((item) => item !== "SC-001")) {
      expect(screen.getByRole("link", { name: new RegExp(`^${code} — `) })).toBeInTheDocument();
    }
    expect(screen.queryByRole("link", { name: /^SC-001 — / })).not.toBeInTheDocument();
  });

  it("switches to Chinese", async () => {
    const user = userEvent.setup();
    render(
      <LanguageProvider>
        <ZhHarness />
      </LanguageProvider>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Glass Kettles / Pitchers" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Inquire about this model" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "zh" }));
    expect(screen.getByRole("heading", { level: 1, name: "玻璃水壶 / 冷水壶" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "咨询此型号" })).toHaveAttribute(
      "href",
      "/contact?product=WK-017",
    );
  });
});
