import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { AboutPage } from "@/components/AboutPage";
import { Header } from "@/components/Header";
import { LanguageProvider } from "@/components/LanguageProvider";
import type { SiteContent } from "@/lib/site-content";

function renderWithLanguage(ui: ReactNode, content?: SiteContent) {
  return render(
    <LanguageProvider content={content}>
      <Header />
      {ui}
    </LanguageProvider>,
  );
}

const ABOUT_MODULE_TITLES = [
  "Company overview",
  "What we make",
  "Our strengths",
  "Milestones",
  "Mission, vision & values",
  "Certifications & compliance",
  "Global markets",
  "Explore more",
  "Talk to us about your requirement",
];

const ABOUT_MODULE_TITLES_ZH = [
  "企业概况",
  "核心业务",
  "企业优势",
  "企业发展历程",
  "使命、愿景与价值观",
  "资质与合规",
  "全球市场",
  "了解更多",
  "与我们沟通您的需求",
];

describe("About page", () => {
  it("renders all nine about modules with honest pending and empty states", () => {
    const { container } = renderWithLanguage(<AboutPage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "About Xintyiyuan — a high-borosilicate glassware manufacturer in Zhucheng, Shandong.",
      }),
    ).toBeInTheDocument();
    for (const title of ABOUT_MODULE_TITLES) {
      expect(screen.getByRole("heading", { level: 2, name: title })).toBeInTheDocument();
    }
    expect(container.querySelectorAll(".factory-module")).toHaveLength(9);

    expect(screen.getByText("Company at a glance")).toBeInTheDocument();
    expect(
      screen.getAllByText("ZHUCHENG XINTYIYUAN GLASS PRODUCTS CO., LTD").length,
    ).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText("Qingdao Port").length).toBeGreaterThanOrEqual(1);

    expect(
      screen.getByText("Company history and milestones are pending company confirmation."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("The company mission, vision and values are pending company confirmation."),
    ).toBeInTheDocument();
    expect(container.querySelector(".about-timeline")).toBeNull();
    expect(
      screen.getByText("No certification system certificates have been added yet."),
    ).toBeInTheDocument();

    expect(container.querySelector("#about-overview")).not.toBeNull();
    expect(container.querySelector("#about-business")).not.toBeNull();
    expect(container.querySelector("#about-strengths")).not.toBeNull();
    expect(container.querySelector("#about-history")).not.toBeNull();
    expect(container.querySelector("#about-culture")).not.toBeNull();
    expect(container.querySelector("#about-certifications")).not.toBeNull();
    expect(container.querySelector("#about-markets")).not.toBeNull();
    expect(container.querySelector("#about-explore")).not.toBeNull();
    expect(container.querySelector("#about-contact")).not.toBeNull();

    expect(screen.getAllByText("Pending company confirmation").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole("link", { name: "View quality & compliance" })).toHaveAttribute(
      "href",
      "/quality-control",
    );
    expect(screen.getByRole("link", { name: "Send an inquiry" })).toHaveAttribute("href", "/contact");
    expect(screen.getByRole("link", { name: "Visit Factory" })).toHaveAttribute("href", "/factory");
    expect(screen.getByRole("link", { name: "View OEM/ODM" })).toHaveAttribute("href", "/oem-odm");
    expect(screen.getByRole("link", { name: "View Quality" })).toHaveAttribute(
      "href",
      "/quality-control",
    );
    expect(screen.getByRole("link", { name: "Browse products" })).toHaveAttribute(
      "href",
      "/products",
    );
  });

  it("switches the about page to Chinese", async () => {
    const user = userEvent.setup();
    const { container } = renderWithLanguage(<AboutPage />);

    await user.click(screen.getByRole("button", { name: "中文" }));
    await waitFor(() =>
      expect(
        screen.getByRole("heading", {
          level: 1,
          name: "走进鑫亿源 — 立足山东诸城的高硼硅玻璃器具制造商。",
        }),
      ).toBeInTheDocument(),
    );
    const modules = [...container.querySelectorAll(".factory-module")];
    expect(modules).toHaveLength(9);
    ABOUT_MODULE_TITLES_ZH.forEach((title, index) => {
      expect(
        within(modules[index] as HTMLElement).getByRole("heading", { level: 2, name: title }),
      ).toBeInTheDocument();
    });
    expect(screen.getByText("企业发展历程待企业确认后补充。")).toBeInTheDocument();
    expect(screen.getByText("企业使命、愿景与价值观待企业确认后补充。")).toBeInTheDocument();
    expect(screen.getAllByText("待企业确认").length).toBeGreaterThanOrEqual(2);
  });

  it("renders CMS-managed about content and shared certification data passed to the route", () => {
    const content: SiteContent = {
      en: {
        aboutPage: {
          title: "CMS about hero",
          overviewParagraphs: [{ id: "p1", text: "Custom overview paragraph." }],
          overviewFacts: [{ label: "Custom fact", value: "Custom fact value" }],
          businessItems: [
            {
              id: "b1",
              title: "Custom business",
              body: "Custom business body",
              linkLabel: "Custom product link",
              linkHref: "/products",
            },
            {
              id: "b2",
              title: "External business",
              body: "External body",
              linkLabel: "External link",
              linkHref: "https://example.com/oem",
            },
          ],
          strengthItems: [
            { title: "Custom strength", body: "Custom strength body", status: "Verified" },
          ],
          milestones: [
            {
              id: "m1",
              period: "2020",
              title: "Custom milestone",
              body: "Custom milestone body",
              status: "Confirmed",
            },
          ],
          cultureItems: [
            { id: "c1", label: "Mission", title: "Custom mission", body: "Custom mission body" },
          ],
          markets: [{ id: "mk1", name: "Custom market", detail: "Custom market detail" }],
          portNote: "Custom port note",
          exploreItems: [
            {
              id: "e1",
              pageKey: "factory",
              title: "Custom explore title",
              body: "Custom explore body",
              linkLabel: "Open factory",
            },
          ],
          certifications: [
            {
              id: "cert1",
              title: "ISO 9001:2015",
              issuer: "SGS",
              certificateNumber: "CN-ISO-001",
              scope: "Glassware manufacturing",
              validUntil: "2027-12-31",
              thumbnail: { url: "/api/media/file/cert-thumb.jpg" },
              file: {
                url: "/api/factory-files/file/iso9001.pdf",
                filename: "iso9001.pdf",
                mimeType: "application/pdf",
              },
            },
            {
              id: "cert2",
              title: "External certificate",
              file: { url: "https://docs.example.com/cert.pdf" },
            },
          ],
        },
      },
      zh: {},
    };

    const shellContent: SiteContent = {
      en: {
        contact: {
          email: "sales@example.com",
          phone: "+1 555 0100",
          address: "CMS Address Street",
        },
      },
      zh: {},
    };

    const { container } = render(
      <LanguageProvider content={shellContent}>
        <Header />
        <AboutPage content={content} />
      </LanguageProvider>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "CMS about hero" })).toBeInTheDocument();
    expect(screen.getByText("Custom overview paragraph.")).toBeInTheDocument();
    expect(screen.getByText("Custom fact")).toBeInTheDocument();
    expect(screen.getByText("Custom fact value")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Custom business" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Custom product link" })).toHaveAttribute(
      "href",
      "/products",
    );
    const externalBusinessLink = screen.getByRole("link", { name: "External link" });
    expect(externalBusinessLink).toHaveAttribute("href", "https://example.com/oem");
    expect(externalBusinessLink).toHaveAttribute("target", "_blank");
    expect(screen.getByText("Verified")).toBeInTheDocument();

    const timeline = container.querySelector(".about-timeline") as HTMLElement;
    expect(within(timeline).getByText("2020")).toBeInTheDocument();
    expect(within(timeline).getByText("Custom milestone")).toBeInTheDocument();
    expect(within(timeline).getByText("Confirmed")).toBeInTheDocument();
    expect(screen.getByText("Mission")).toBeInTheDocument();
    expect(screen.getByText("Custom mission body")).toBeInTheDocument();

    expect(screen.getByText("Custom market")).toBeInTheDocument();
    expect(screen.getByText("Custom port note")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open factory" })).toHaveAttribute("href", "/factory");

    expect(screen.getByRole("heading", { level: 3, name: "ISO 9001:2015" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "External certificate" })).toBeInTheDocument();
    expect(screen.getByText("Issuing body")).toBeInTheDocument();
    expect(screen.getByText("SGS")).toBeInTheDocument();
    expect(container.querySelector("img.factory-doc-photo")).toHaveAttribute(
      "src",
      "/api/media/file/cert-thumb.jpg",
    );
    const downloads = screen.getAllByRole("link", { name: "Download certificate" });
    expect(downloads[0]).toHaveAttribute("href", "/api/factory-files/file/iso9001.pdf");
    expect(downloads[0]).toHaveAttribute("download", "iso9001.pdf");
    expect(downloads[1]).toHaveAttribute("href", "https://docs.example.com/cert.pdf");
    expect(downloads[1]).toHaveAttribute("target", "_blank");

    expect(screen.getByRole("link", { name: "sales@example.com" })).toHaveAttribute(
      "href",
      "mailto:sales@example.com",
    );
    expect(screen.getByRole("link", { name: "+1 555 0100" })).toHaveAttribute(
      "href",
      "tel:+15550100",
    );
    expect(screen.getByText("CMS Address Street")).toBeInTheDocument();
  });
});
