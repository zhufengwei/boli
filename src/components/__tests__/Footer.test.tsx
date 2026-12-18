import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LanguageProvider } from "@/components/LanguageProvider";
import { TECH_SUPPORT_CREDIT } from "@/lib/credit";
import type { SiteContent } from "@/lib/site-content";

function renderFooter(ui: ReactNode = <Footer />, content?: SiteContent) {
  return render(
    <LanguageProvider content={content}>
      <Header />
      {ui}
    </LanguageProvider>,
  );
}

describe("Footer technical-support credit", () => {
  it("renders the fixed Nomi Culture credit and link in English", () => {
    renderFooter();

    const credit = screen.getByTestId("technical-support-credit");
    expect(credit).toHaveTextContent("Technical support: Nomi Culture");
    expect(credit).toHaveAttribute("href", TECH_SUPPORT_CREDIT.url);
    expect(credit).toHaveAttribute("href", "https://www.nomi.beer");
    expect(credit).toHaveAttribute("target", "_blank");
    expect(credit).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("shows the Chinese credit after switching language", async () => {
    const user = userEvent.setup();
    renderFooter();

    await user.click(screen.getByRole("button", { name: "中文" }));
    await waitFor(() =>
      expect(screen.getByTestId("technical-support-credit")).toHaveTextContent(
        "技术支持：诺米文化",
      ),
    );
    expect(screen.getByTestId("technical-support-credit")).toHaveAttribute(
      "href",
      "https://www.nomi.beer",
    );
    expect(screen.getByTestId("technical-support-credit")).toHaveAttribute("target", "_blank");
  });

  it("cannot be removed or changed by CMS footer overrides", () => {
    const cmsContent = {
      en: {
        footer: {
          tagline: "CMS footer tagline",
          rights: "CMS rights",
          visualNote: "CMS visual note",
          technicalSupportCredit: "",
          credit: "Replaced credit",
          nameEn: "Other Company",
        },
      },
      zh: {
        footer: {
          technicalSupportCredit: "",
          credit: "被替换",
        },
      },
    } as unknown as SiteContent;

    renderFooter(<Footer />, cmsContent);

    const credit = screen.getByTestId("technical-support-credit");
    expect(credit).toHaveTextContent("Technical support: Nomi Culture");
    expect(credit).toHaveAttribute("href", "https://www.nomi.beer");
    expect(screen.getByText("CMS footer tagline")).toBeInTheDocument();
    expect(screen.queryByText("Replaced credit")).not.toBeInTheDocument();
  });
});
