import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { FactoryPage } from "@/components/FactoryPage";
import { Header } from "@/components/Header";
import { LanguageProvider } from "@/components/LanguageProvider";
import { OemOdmPage } from "@/components/OemOdmPage";
import type { SiteContent } from "@/lib/site-content";

function renderWithLanguage(ui: ReactNode) {
  return render(
    <LanguageProvider>
      <Header />
      {ui}
    </LanguageProvider>,
  );
}

const FACTORY_MODULE_TITLES = [
  "Factory overview",
  "Factory video",
  "Plant & workshop environment",
  "Certification system",
  "Product test reports",
  "Export standards & compliance",
  "Factory audit reports",
  "Production equipment",
  "Production process",
  "Production capacity",
  "Research & development",
  "Warehouse & packing",
  "Factory cooperation",
];

const FACTORY_MODULE_TITLES_ZH = [
  "工厂介绍",
  "工厂实拍视频",
  "厂房环境",
  "认证体系与资质证书",
  "产品检测报告",
  "出口标准与合规",
  "验厂报告",
  "生产设备",
  "生产流程",
  "生产能力",
  "研发能力",
  "仓储包装",
  "工厂合作",
];

describe("Factory page", () => {
  it("renders all thirteen factory modules in English", () => {
    const { container } = renderWithLanguage(<FactoryPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Inside our glassware factory in Zhucheng, Shandong." }),
    ).toBeInTheDocument();

    for (const title of FACTORY_MODULE_TITLES) {
      expect(screen.getByRole("heading", { level: 2, name: title })).toBeInTheDocument();
    }

    expect(container.querySelectorAll(".factory-module")).toHaveLength(13);
    expect(container.querySelector("#factory-videos")).not.toBeNull();
    expect(container.querySelector("#factory-certifications")).not.toBeNull();
    expect(container.querySelector("#factory-reports")).not.toBeNull();
    expect(container.querySelector("#factory-export-standards")).not.toBeNull();
    expect(container.querySelector("#factory-audits")).not.toBeNull();
    expect(container.querySelector("#factory-process")).not.toBeNull();
    expect(container.querySelector("#factory-cooperation")).not.toBeNull();
    expect(screen.getByText("No factory video has been published yet. Real footage will be added once supplied by the company.")).toBeInTheDocument();
    expect(screen.getByText("No product test reports have been added yet.")).toBeInTheDocument();
    expect(screen.getByText("No factory audit reports have been added yet.")).toBeInTheDocument();
  });

  it("marks unverified factory, equipment, capacity and warehouse details as pending", () => {
    const { container } = renderWithLanguage(<FactoryPage />);

    expect(screen.getAllByText("Pending").length).toBeGreaterThanOrEqual(7);
    expect(
      screen.getByText("No production types and actual capacity data have been added yet."),
    ).toBeInTheDocument();
    expect(screen.getByText(/figures with different units or periods are not summed/)).toBeInTheDocument();
    expect(screen.getAllByText(/have not yet been supplied by the factory/).length).toBeGreaterThan(0);

    const capacityModule = container.querySelector("#factory-capacity");
    expect(capacityModule).not.toBeNull();
    expect(capacityModule?.querySelector(".factory-empty-state")).not.toBeNull();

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

    for (const title of FACTORY_MODULE_TITLES_ZH) {
      expect(screen.getByRole("heading", { level: 2, name: title })).toBeInTheDocument();
    }
    expect(screen.getAllByText("待补充").length).toBeGreaterThanOrEqual(7);
    expect(screen.getByText("尚未录入生产类型及实际产能。")).toBeInTheDocument();
  });

  it("renders custom production types with actual capacity, order intake and optional order status", () => {
    const content: SiteContent = {
      en: {
        factoryPage: {
          productionTypes: [
            {
              id: "pt1",
              name: "Hand-blown glassware",
              description: "Mouth-blown high-borosilicate items",
              capacityValue: "12,000",
              capacityUnit: "pieces",
              capacityPeriod: "day",
              capacityBasis: "Two shifts, 8 hours each",
              orderTypes: ["regular", "oemOdm", "trial"],
              moq: "1,000 pieces",
              batchRange: "5,000–20,000 pieces",
              maxOrder: "50,000 pieces",
              trialSupport: "supported",
              trialRange: "50–500 pieces",
              trialLeadTime: "7–10 working days",
              leadTime: "25–35 days",
              leadTimeBasis: "After deposit and pre-production sample approval",
              orderStatus: "tight",
              statusUpdatedAt: "2026-12-18",
              orderNote: "Peak season schedule applies.",
            },
            {
              id: "pt2",
              name: "Pressed glassware",
            },
          ],
        },
      },
      zh: {},
    };

    const { container } = render(
      <LanguageProvider content={content}>
        <Header />
        <FactoryPage />
      </LanguageProvider>,
    );

    const cards = container.querySelectorAll(".factory-capacity-card");
    expect(cards).toHaveLength(2);
    const firstCard = within(cards[0] as HTMLElement);
    const secondCard = within(cards[1] as HTMLElement);

    expect(
      screen.getByRole("heading", { level: 3, name: "Hand-blown glassware" }),
    ).toBeInTheDocument();
    expect(firstCard.getByText("Mouth-blown high-borosilicate items")).toBeInTheDocument();
    expect(firstCard.getByText("12,000")).toBeInTheDocument();
    expect(firstCard.getByText("pieces")).toBeInTheDocument();
    expect(firstCard.getByText("per day")).toBeInTheDocument();
    expect(firstCard.getByText("Two shifts, 8 hours each")).toBeInTheDocument();

    expect(firstCard.getByText("Regular bulk orders")).toBeInTheDocument();
    expect(firstCard.getByText("OEM/ODM orders")).toBeInTheDocument();
    expect(firstCard.getByText("Small-batch trial production")).toBeInTheDocument();
    expect(firstCard.getByText("MOQ")).toBeInTheDocument();
    expect(firstCard.getByText("1,000 pieces")).toBeInTheDocument();
    expect(firstCard.getByText("Supported")).toBeInTheDocument();
    expect(firstCard.getByText("25–35 days")).toBeInTheDocument();
    expect(firstCard.getByText("After deposit and pre-production sample approval")).toBeInTheDocument();
    expect(firstCard.getByText("Peak season schedule applies.")).toBeInTheDocument();

    const status = cards[0].querySelector(".factory-order-status.is-tight");
    expect(status).not.toBeNull();
    expect(status).toHaveTextContent("Tight schedule");
    expect(firstCard.getByText("Updated 2026-12-18")).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { level: 3, name: "Pressed glassware" }),
    ).toBeInTheDocument();
    expect(secondCard.getByText("Pending")).toBeInTheDocument();
    expect(secondCard.getByText("Order intake details pending.")).toBeInTheDocument();
    expect(container.querySelectorAll(".factory-order-empty")).toHaveLength(1);
  });

  it("merges factory-only CMS content passed to the factory route", () => {
    const content: SiteContent = {
      en: {
        factoryPage: {
          title: "CMS factory hero",
          productionTypes: [{ id: "route-pt", name: "Route content type" }],
        },
      },
      zh: {},
    };

    render(
      <LanguageProvider>
        <Header />
        <FactoryPage content={content} />
      </LanguageProvider>,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "CMS factory hero" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Route content type" })).toBeInTheDocument();
    expect(screen.getAllByText("Pending").length).toBeGreaterThan(0);
  });

  it("renders CMS-managed videos, photos, certificates, reports, audits and export standards with downloads", () => {
    const content: SiteContent = {
      en: {
        factoryPage: {
          videos: [
            {
              id: "v1",
              title: "Factory tour video",
              description: "Walkthrough of the workshop",
              location: "Zhucheng",
              recordedAt: "2026-12",
              url: "https://cdn.example.com/factory-tour.mp4",
              poster: { url: "/api/media/file/poster.jpg" },
            },
          ],
          gallery: [
            {
              id: "p1",
              title: "Workshop floor",
              image: { url: "/api/media/file/workshop.jpg", alt: "Workshop floor" },
              location: "Workshop A",
              takenAt: "2026-12",
            },
          ],
          certifications: [
            {
              id: "c1",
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
          ],
          reports: [
            {
              id: "r1",
              title: "LFGB Test Report",
              reportType: "LFGB",
              reportNumber: "LF-2026-001",
              lab: "TUV",
              productModel: "KBS-1",
              thumbnail: { url: "/api/media/file/report-thumb.jpg" },
              file: { url: "https://reports.example.com/lfgb-kbs1.pdf" },
            },
          ],
          audits: [
            {
              id: "a1",
              title: "BSCI Audit Report",
              auditType: "BSCI",
              auditor: "TUV Rheinland",
              auditedAt: "2026-10",
              result: "B",
              file: {
                url: "/api/factory-files/file/bsci-audit.pdf",
                filename: "bsci-audit.pdf",
                mimeType: "application/pdf",
              },
            },
          ],
          exportStandards: [
            {
              id: "e1",
              market: "EU",
              standard: "LFGB / EU 1935/2004",
              requirement: "Food-contact compliance confirmed per model",
              documents: "Test report, declaration",
              file: { url: "https://docs.example.com/eu-declaration.pdf" },
            },
          ],
        },
      },
      zh: {},
    };

    const { container } = render(
      <LanguageProvider content={content}>
        <Header />
        <FactoryPage />
      </LanguageProvider>,
    );

    const video = container.querySelector(".factory-video-frame video");
    expect(video).not.toBeNull();
    expect(video).toHaveAttribute("poster", "/api/media/file/poster.jpg");
    expect(container.querySelector(".factory-video-frame source")).toHaveAttribute(
      "src",
      "https://cdn.example.com/factory-tour.mp4",
    );
    expect(screen.getByRole("heading", { level: 3, name: "Factory tour video" })).toBeInTheDocument();

    expect(container.querySelector("img.factory-photo-img")).toHaveAttribute(
      "src",
      "/api/media/file/workshop.jpg",
    );
    expect(screen.getByText("Workshop floor")).toBeInTheDocument();

    const thumbnails = [...container.querySelectorAll("img.factory-doc-photo")].map((img) =>
      img.getAttribute("src"),
    );
    expect(thumbnails).toEqual([
      "/api/media/file/cert-thumb.jpg",
      "/api/media/file/report-thumb.jpg",
    ]);

    const certDownload = screen.getByRole("link", { name: "Download certificate" });
    expect(certDownload).toHaveAttribute("href", "/api/factory-files/file/iso9001.pdf");
    expect(certDownload).toHaveAttribute("download", "iso9001.pdf");
    expect(screen.getByText("ISO 9001:2015")).toBeInTheDocument();

    const reportDownload = screen.getByRole("link", { name: "Download report" });
    expect(reportDownload).toHaveAttribute("href", "https://reports.example.com/lfgb-kbs1.pdf");
    expect(reportDownload).toHaveAttribute("target", "_blank");
    expect(reportDownload).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByRole("heading", { level: 3, name: "LFGB Test Report" })).toBeInTheDocument();

    const auditDownload = screen.getByRole("link", { name: "Download audit PDF" });
    expect(auditDownload).toHaveAttribute("href", "/api/factory-files/file/bsci-audit.pdf");
    expect(auditDownload).toHaveAttribute("download", "bsci-audit.pdf");
    expect(screen.getByRole("heading", { level: 3, name: "BSCI Audit Report" })).toBeInTheDocument();

    const exportDownload = screen.getByRole("link", { name: "Download document" });
    expect(exportDownload).toHaveAttribute("href", "https://docs.example.com/eu-declaration.pdf");
    expect(screen.getByRole("heading", { level: 3, name: "LFGB / EU 1935/2004" })).toBeInTheDocument();

    expect(screen.queryByText("No factory video has been published yet. Real footage will be added once supplied by the company.")).toBeNull();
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
