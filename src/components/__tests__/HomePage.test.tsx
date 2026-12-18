import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HomePage } from "@/components/home/HomePage";
import { LanguageProvider } from "@/components/LanguageProvider";
import { CATALOG_COLLECTIONS, modelsForCollection } from "@/lib/catalog";

function renderSite() {
  return render(
    <LanguageProvider>
      <Header />
      <main id="main-content">
        <HomePage />
      </main>
      <Footer />
    </LanguageProvider>,
  );
}

describe("homepage", () => {
  it("renders English by default with all seven sections", () => {
    const { container } = renderSite();

    expect(document.documentElement.lang).toBe("en");
    expect(
      screen.getByRole("heading", { level: 1, name: "High-borosilicate glass, shaped with precision." }),
    ).toBeInTheDocument();

    for (const id of ["home", "profile", "products", "factory", "quality", "markets", "contact"]) {
      expect(container.querySelector(`#${id}`)).not.toBeNull();
    }

    expect(screen.getByRole("heading", { name: "A glass manufacturer based in Zhucheng, Shandong." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "4 collections. 78 catalog models." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Automated lines/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Quality that is checked, model by model." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Serving buyers across three regions." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Start an inquiry." })).toBeInTheDocument();
  });

  it("shows the four collections and all 78 model codes", () => {
    renderSite();

    const expectedCodes = CATALOG_COLLECTIONS.flatMap((collection) => modelsForCollection(collection));
    expect(expectedCodes).toHaveLength(78);

    for (const collection of CATALOG_COLLECTIONS) {
      const name =
        collection.id === "sc"
          ? "Single-Wall Glass Cups"
          : collection.id === "dc"
            ? "Double-Wall Glass Cups"
            : collection.id === "st"
              ? "Glass Storage Jars"
              : "Glass Kettles / Pitchers";
      expect(screen.getByRole("heading", { level: 3, name })).toBeInTheDocument();
    }

    const modelLinks = screen.getAllByRole("link", { name: /^[A-Z]{2}-\d{3} — / });
    expect(modelLinks).toHaveLength(78);

    for (const code of expectedCodes) {
      expect(screen.getByRole("link", { name: new RegExp(`^${code} — `) })).toBeInTheDocument();
    }

    expect(screen.getByRole("link", { name: /^SC-001 — / })).toHaveAttribute("href", "/products/sc-001");
    expect(screen.getByRole("link", { name: /^WK-017 — / })).toHaveAttribute("href", "/products/wk-017");
  });

  it("never uses Storage Tank or unverified certification claims", () => {
    const { container } = renderSite();
    const text = container.textContent ?? "";
    const lower = text.toLowerCase();

    expect(lower).not.toContain("storage tank");
    expect(lower).not.toContain("unsplash");
    expect(lower).not.toMatch(/iso\s*9001/);
    expect(lower).not.toMatch(/fda[ -]?certified|lfgb[ -]?certified/);
    expect(container.querySelectorAll("img")).toHaveLength(0);

    expect(text).toContain("Glass Storage Jars");
    expect(text).toContain("We do not state that all products hold FDA or LFGB certification.");
    expect(text).toContain("Illustrative rendering — not a factory or product photograph.");
    expect(text).toContain("Illustrative diagram — not a factory photograph.");
    expect(text).toContain("The English company name is provisional and awaits company confirmation.");
  });

  it("links navigation to the seven site pages and hero CTAs work", () => {
    renderSite();

    const primaryNav = screen.getByRole("navigation", { name: "Primary navigation" });
    const links = within(primaryNav).getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual([
      "Home",
      "Products",
      "Factory",
      "OEM/ODM",
      "Quality",
      "About Us",
      "Contact",
    ]);
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "#home",
      "/products",
      "/factory",
      "/oem-odm",
      "/quality-control",
      "/about",
      "/contact",
    ]);

    expect(screen.getByRole("link", { name: "Explore 78 models" })).toHaveAttribute("href", "#products");
    expect(screen.getByRole("link", { name: "Send an inquiry" })).toHaveAttribute("href", "#contact");

    const indexLinks = within(screen.getByRole("navigation", { name: "Catalog index" })).getAllByRole("link");
    expect(indexLinks.map((link) => link.getAttribute("href"))).toEqual([
      "#collection-sc",
      "#collection-dc",
      "#collection-st",
      "#collection-wk",
    ]);
  });

  it("switches the whole homepage between English and Chinese", async () => {
    const user = userEvent.setup();
    renderSite();

    await user.click(screen.getByRole("button", { name: "中文" }));

    await waitFor(() => expect(document.documentElement.lang).toBe("zh-CN"));
    expect(
      screen.getByRole("heading", { level: 1, name: "高硼硅玻璃，精工成形。" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "主导航" }).textContent).toContain("首页");
    expect(screen.getByRole("navigation", { name: "主导航" }).textContent).toContain("产品");
    expect(screen.getByRole("navigation", { name: "主导航" }).textContent).toContain("工厂");
    expect(screen.getByRole("navigation", { name: "主导航" }).textContent).toContain("OEM/ODM");
    expect(screen.getByRole("navigation", { name: "主导航" }).textContent).toContain("质量");
    expect(screen.getByRole("navigation", { name: "主导航" }).textContent).toContain("企业简介");
    expect(screen.getByRole("navigation", { name: "主导航" }).textContent).toContain("联系");
    expect(screen.getAllByText(/诸城市鑫亿源玻璃科技有限公司/).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "中文" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "EN" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getAllByRole("link", { name: /^[A-Z]{2}-\d{3} — / })).toHaveLength(78);
    expect(screen.getByText("4 大系列，78 个目录型号。")).toBeInTheDocument();
    expect(screen.getByText("我们不会声称所有产品均已获得 FDA 或 LFGB 认证。", { exact: false })).toBeInTheDocument();
    expect(window.localStorage.getItem("xintyiyuan-language")).toBe("zh");

    await user.click(screen.getByRole("button", { name: "EN" }));
    await waitFor(() => expect(document.documentElement.lang).toBe("en"));
    expect(
      screen.getByRole("heading", { level: 1, name: "High-borosilicate glass, shaped with precision." }),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem("xintyiyuan-language")).toBe("en");
  });

  it("restores the stored language after remount", async () => {
    window.localStorage.setItem("xintyiyuan-language", "zh");
    renderSite();
    await waitFor(() => expect(document.documentElement.lang).toBe("zh-CN"));
    expect(screen.getByRole("heading", { level: 1, name: "高硼硅玻璃，精工成形。" })).toBeInTheDocument();
  });

  it("opens the Products dropdown menu with category links", async () => {
    const user = userEvent.setup();
    renderSite();

    const primaryNav = screen.getByRole("navigation", { name: "Primary navigation" });
    const productsLink = within(primaryNav).getByRole("link", { name: "Products" });
    expect(productsLink).toHaveAttribute("aria-expanded", "false");
    expect(document.getElementById("products-menu")).toBeNull();

    await user.click(productsLink);
    expect(productsLink).toHaveAttribute("aria-expanded", "true");
    const dropdown = document.getElementById("products-menu") as HTMLElement;
    expect(dropdown).not.toBeNull();
    expect(within(dropdown).getByRole("link", { name: "All products" })).toHaveAttribute(
      "href",
      "/products",
    );
    expect(within(dropdown).getByRole("link", { name: "Featured products" })).toHaveAttribute(
      "href",
      "#featured-products",
    );

    const categoryLinks = within(
      within(dropdown).getByRole("list", { name: "Product categories" }),
    ).getAllByRole("link");
    expect(categoryLinks.map((link) => link.getAttribute("href"))).toEqual([
      "/products#collection-sc",
      "/products#collection-dc",
      "/products#collection-st",
      "/products#collection-wk",
    ]);
    expect(categoryLinks[0].textContent).toContain("Single-Wall Glass Cups");

    await user.click(categoryLinks[0]);
    expect(productsLink).toHaveAttribute("aria-expanded", "false");
    expect(document.getElementById("products-menu")).toBeNull();
  });

  it("closes the Products dropdown with Escape", () => {
    renderSite();

    const primaryNav = screen.getByRole("navigation", { name: "Primary navigation" });
    const productsLink = within(primaryNav).getByRole("link", { name: "Products" });
    fireEvent.mouseEnter(productsLink.parentElement as HTMLElement);
    expect(productsLink).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById("products-menu")).not.toBeNull();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(productsLink).toHaveAttribute("aria-expanded", "false");
    expect(document.getElementById("products-menu")).toBeNull();
  });

  it("opens and closes the mobile navigation menu", async () => {
    const user = userEvent.setup();
    renderSite();

    const toggle = screen.getByRole("button", { name: "Open navigation menu" });
    const panel = document.getElementById("mobile-navigation");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAttribute("aria-controls", "mobile-navigation");
    expect(panel).toHaveAttribute("hidden");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveAccessibleName("Close navigation menu");
    expect(panel).not.toHaveAttribute("hidden");

    const mobileNav = within(panel as HTMLElement).getByRole("navigation", { name: "Mobile navigation" });
    const mobileLinks = within(mobileNav).getAllByRole("link");
    expect(mobileLinks.map((link) => link.textContent)).toEqual([
      "Home",
      "Products",
      "Factory",
      "OEM/ODM",
      "Quality",
      "About Us",
      "Contact",
    ]);
    expect(mobileLinks[1]).toHaveAttribute("href", "/products");

    await user.click(mobileLinks[1]);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(panel).not.toHaveAttribute("hidden");
    expect(mobileLinks[1]).toHaveAttribute("aria-expanded", "true");
    const submenu = document.getElementById("mobile-products-menu") as HTMLElement;
    expect(submenu).not.toBeNull();
    const submenuLinks = within(submenu).getAllByRole("link");
    expect(submenuLinks.map((link) => link.getAttribute("href"))).toEqual([
      "/products",
      "#featured-products",
      "/products#collection-sc",
      "/products#collection-dc",
      "/products#collection-st",
      "/products#collection-wk",
    ]);

    await user.click(submenuLinks[0]);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(panel).toHaveAttribute("hidden");

    await user.click(toggle);
    expect(panel).not.toHaveAttribute("hidden");
    expect(document.getElementById("mobile-products-menu")).toBeNull();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(panel).toHaveAttribute("hidden");
  });

  it("translates the mobile menu labels in Chinese", async () => {
    const user = userEvent.setup();
    renderSite();

    await user.click(screen.getByRole("button", { name: "中文" }));
    const toggle = screen.getByRole("button", { name: "打开导航菜单" });
    await user.click(toggle);
    const panel = document.getElementById("mobile-navigation") as HTMLElement;
    expect(within(panel).getByRole("navigation", { name: "移动端导航" }).textContent).toContain("产品");
    expect(toggle).toHaveAccessibleName("关闭导航菜单");
  });

  it("labels every visible button and links the footer to company pages", () => {
    renderSite();

    for (const button of screen.getAllByRole("button")) {
      expect(button).toHaveAccessibleName();
    }

    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByRole("link", { name: "Product directory" })).toHaveAttribute("href", "/products");
    expect(within(footer).getByRole("link", { name: "Company profile" })).toHaveAttribute("href", "/about");
    expect(within(footer).getByRole("link", { name: "Factory" })).toHaveAttribute("href", "/factory");
    expect(within(footer).getByRole("link", { name: "Contact page" })).toHaveAttribute("href", "/contact");
    expect(within(footer).getByText(/All product and factory visuals on this page are illustrative/)).toBeInTheDocument();
  });
});
