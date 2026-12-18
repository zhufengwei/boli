import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Hero } from "@/components/home/Hero";
import { LanguageProvider } from "@/components/LanguageProvider";

describe("Hero with no published product series", () => {
  it("hides zero-valued catalog stats and the catalog index", () => {
    render(
      <LanguageProvider series={{ en: [], zh: [] }}>
        <Hero />
      </LanguageProvider>,
    );

    expect(screen.queryByRole("link", { name: /Explore \d+ models/ })).not.toBeInTheDocument();
    expect(screen.queryByText("product collections")).not.toBeInTheDocument();
    expect(screen.queryByText("catalog models")).not.toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Catalog index" })).not.toBeInTheDocument();
    expect(screen.getByText("OEM / ODM")).toBeInTheDocument();
    expect(screen.getByText("Qingdao Port")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Send an inquiry" })).toHaveAttribute("href", "#contact");
  });
});
