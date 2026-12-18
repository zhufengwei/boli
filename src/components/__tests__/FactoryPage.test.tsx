import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { FactoryPage } from "@/components/FactoryPage";
import { Header } from "@/components/Header";
import { LanguageProvider } from "@/components/LanguageProvider";
import { OemOdmPage } from "@/components/OemOdmPage";

function renderWithLanguage(ui: ReactNode) {
  return render(
    <LanguageProvider>
      <Header />
      {ui}
    </LanguageProvider>,
  );
}

describe("Factory page", () => {
  it("renders all eight factory modules in English", () => {
    const { container } = renderWithLanguage(<FactoryPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Inside our glassware factory in Zhucheng, Shandong." }),
    ).toBeInTheDocument();

    for (const title of [
      "Factory overview",
      "Plant & workshop environment",
      "Production equipment",
      "Production process",
      "Production capacity",
      "Research & development",
      "Warehouse & packing",
      "Factory cooperation",
    ]) {
      expect(screen.getByRole("heading", { level: 2, name: title })).toBeInTheDocument();
    }

    expect(container.querySelectorAll(".factory-module")).toHaveLength(8);
    expect(container.querySelector("#factory-process")).not.toBeNull();
    expect(container.querySelector("#factory-cooperation")).not.toBeNull();
  });

  it("marks unverified factory, equipment, capacity and warehouse details as pending", () => {
    renderWithLanguage(<FactoryPage />);

    expect(screen.getAllByText("Pending").length).toBeGreaterThanOrEqual(8);
    expect(screen.getByText(/No estimated figures are published/)).toBeInTheDocument();
    expect(screen.getAllByText(/have not yet been supplied by the factory/).length).toBeGreaterThan(0);

    const table = screen.getByRole("table");
    expect(table).toBeInTheDocument();
    for (const column of ["Equipment", "Brand", "Model", "Equipment photo"]) {
      expect(screen.getByRole("columnheader", { name: column })).toBeInTheDocument();
    }
  });

  it("links factory cooperation actions to the OEM/ODM and contact pages", () => {
    renderWithLanguage(<FactoryPage />);

    expect(screen.getByRole("link", { name: "Explore OEM/ODM services" })).toHaveAttribute(
      "href",
      "/oem-odm",
    );
    expect(screen.getByRole("link", { name: "Contact our factory" })).toHaveAttribute(
      "href",
      "/contact",
    );
  });

  it("switches the factory page to Chinese", async () => {
    const user = userEvent.setup();
    renderWithLanguage(<FactoryPage />);

    await user.click(screen.getByRole("button", { name: "中文" }));
    await waitFor(() =>
      expect(
        screen.getByRole("heading", { level: 1, name: "走进诸城玻璃器具制造工厂。" }),
      ).toBeInTheDocument(),
    );

    for (const title of [
      "工厂介绍",
      "厂房环境",
      "生产设备",
      "生产流程",
      "生产能力",
      "研发能力",
      "仓储包装",
      "工厂合作",
    ]) {
      expect(screen.getByRole("heading", { level: 2, name: title })).toBeInTheDocument();
    }
    expect(screen.getAllByText("待补充").length).toBeGreaterThanOrEqual(8);
  });
});

describe("OEM/ODM page", () => {
  it("presents a dedicated service page distinct from the factory page", () => {
    renderWithLanguage(<OemOdmPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Custom glassware developed around your brief." }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "What we do for your brand" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "What can be customized" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "How an OEM/ODM project moves forward" }),
    ).toBeInTheDocument();

    const inquiryLinks = screen.getAllByRole("link", { name: "Start an OEM/ODM inquiry" });
    expect(inquiryLinks).toHaveLength(2);
    for (const link of inquiryLinks) {
      expect(link).toHaveAttribute("href", "/contact");
    }
    const factoryLinks = screen.getAllByRole("link", { name: "See our factory" });
    expect(factoryLinks.length).toBeGreaterThanOrEqual(1);
    for (const link of factoryLinks) {
      expect(link).toHaveAttribute("href", "/factory");
    }
  });
});
