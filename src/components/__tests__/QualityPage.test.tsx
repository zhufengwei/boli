import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { Header } from "@/components/Header";
import { LanguageProvider } from "@/components/LanguageProvider";
import { QualityPage } from "@/components/QualityPage";
import type { SiteContent } from "@/lib/site-content";

function renderWithLanguage(ui: ReactNode) {
  return render(
    <LanguageProvider>
      <Header />
      {ui}
    </LanguageProvider>,
  );
}

const QUALITY_MODULE_TITLES = [
  "What we confirm with you",
  "How quality is controlled",
  "Inspection items & standards",
  "Testing capability & laboratory",
  "Certification system",
  "Product test reports",
  "Export markets & compliance",
  "Factory audits & third-party inspections",
  "Nonconforming product & traceability",
  "What to confirm before ordering",
];

const QUALITY_MODULE_TITLES_ZH = [
  "我们会与您确认的事项",
  "质量控制流程",
  "检验项目与标准",
  "检测能力与实验室",
  "认证体系与资质证书",
  "产品检测报告",
  "出口市场与合规",
  "验厂与第三方审核报告",
  "质量异常与追溯",
  "下单前需要确认的事项",
];

describe("Quality page", () => {
  it("renders all ten quality modules with honest pending states", () => {
    const { container } = renderWithLanguage(<QualityPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Quality that is checked, model by model." }),
    ).toBeInTheDocument();
    for (const title of QUALITY_MODULE_TITLES) {
      expect(screen.getByRole("heading", { level: 2, name: title })).toBeInTheDocument();
    }
    expect(container.querySelectorAll(".factory-module")).toHaveLength(10);

    expect(
      screen.getByText(
        "No laboratory photos have been added yet. Real photos will be published once supplied by the company.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("No certification system certificates have been added yet.")).toBeInTheDocument();
    expect(screen.getByText("No product test reports have been added yet.")).toBeInTheDocument();
    expect(screen.getByText("No factory audit reports have been added yet.")).toBeInTheDocument();
    expect(screen.getAllByText("Pending").length).toBeGreaterThanOrEqual(20);

    expect(screen.getByText("Are all products FDA or LFGB certified?")).toBeInTheDocument();
    expect(
      screen.getAllByText(/We do not state that all products hold FDA or LFGB certification/).length,
    ).toBeGreaterThan(0);

    expect(screen.getByRole("link", { name: "Discuss quality requirements" })).toHaveAttribute(
      "href",
      "/contact",
    );
  });

  it("switches the quality page to Chinese", async () => {
    const user = userEvent.setup();
    renderWithLanguage(<QualityPage />);

    await user.click(screen.getByRole("button", { name: "中文" }));
    await waitFor(() =>
      expect(
        screen.getByRole("heading", { level: 1, name: "质量控制，逐型号核验。" }),
      ).toBeInTheDocument(),
    );
    for (const title of QUALITY_MODULE_TITLES_ZH) {
      expect(screen.getByRole("heading", { level: 2, name: title })).toBeInTheDocument();
    }
    expect(screen.getAllByText("待补充").length).toBeGreaterThanOrEqual(20);
  });

  it("renders CMS-managed quality content and shared compliance data passed to the route", () => {
    const content: SiteContent = {
      en: {
        qualityPage: {
          title: "CMS quality hero",
          processSteps: [
            {
              step: "01",
              title: "Custom incoming check",
              body: "Custom step body",
              inspectionPoints: "Material grade check",
              method: "Caliper and visual check",
              record: "QC-01 form",
            },
          ],
          inspectionItems: [
            {
              id: "i1",
              item: "Dimensions",
              method: "Caliper",
              criteria: "Per approved drawing",
              record: "Inspection sheet",
            },
            { id: "i2", item: "Appearance" },
          ],
          labPhotos: [
            {
              id: "lp1",
              title: "Testing lab",
              image: { url: "/api/media/file/lab.jpg", alt: "Testing lab" },
              description: "Lab interior",
              location: "Zhucheng",
              takenAt: "2026-12",
            },
          ],
          labEquipment: [
            {
              id: "le1",
              name: "Thickness gauge",
              brand: "Test brand",
              model: "TM-1",
              purpose: "Wall thickness",
              image: { url: "https://cdn.example.com/gauge.jpg" },
            },
          ],
          traceabilityItems: [
            { title: "Batch traceability", body: "Confirmed procedure", status: "Documented" },
          ],
          faqs: [{ id: "f1", question: "Custom question?", answer: "Custom answer." }],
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
      <LanguageProvider>
        <Header />
        <QualityPage content={content} />
      </LanguageProvider>,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "CMS quality hero" }),
    ).toBeInTheDocument();

    expect(screen.getByRole("heading", { level: 3, name: "Custom incoming check" })).toBeInTheDocument();
    expect(screen.getByText("Material grade check")).toBeInTheDocument();
    expect(screen.getByText("Caliper and visual check")).toBeInTheDocument();
    expect(screen.getByText("QC-01 form")).toBeInTheDocument();

    const inspectionTable = container.querySelector(".quality-inspection-table") as HTMLElement;
    expect(within(inspectionTable).getByText("Dimensions")).toBeInTheDocument();
    expect(within(inspectionTable).getByText("Per approved drawing")).toBeInTheDocument();
    expect(within(inspectionTable).getByText("Appearance")).toBeInTheDocument();

    expect(container.querySelector("img.factory-photo-img")).toHaveAttribute(
      "src",
      "/api/media/file/lab.jpg",
    );
    expect(screen.getByText("Thickness gauge")).toBeInTheDocument();
    expect(container.querySelector("img.factory-equipment-photo")).toHaveAttribute(
      "src",
      "https://cdn.example.com/gauge.jpg",
    );

    expect(screen.getByText("Batch traceability")).toBeInTheDocument();
    expect(screen.getByText("Documented")).toBeInTheDocument();
    expect(screen.getByText("Custom question?")).toBeInTheDocument();
    expect(screen.getByText("Custom answer.")).toBeInTheDocument();

    const thumbnails = [...container.querySelectorAll("img.factory-doc-photo")].map((img) =>
      img.getAttribute("src"),
    );
    expect(thumbnails).toEqual([
      "/api/media/file/cert-thumb.jpg",
      "/api/media/file/report-thumb.jpg",
    ]);
    expect(screen.getByRole("link", { name: "Download certificate" })).toHaveAttribute(
      "href",
      "/api/factory-files/file/iso9001.pdf",
    );
    expect(screen.getByRole("link", { name: "Download report" })).toHaveAttribute(
      "href",
      "https://reports.example.com/lfgb-kbs1.pdf",
    );
    expect(screen.getByRole("link", { name: "Download audit PDF" })).toHaveAttribute(
      "href",
      "/api/factory-files/file/bsci-audit.pdf",
    );
    expect(screen.getByRole("link", { name: "Download document" })).toHaveAttribute(
      "href",
      "https://docs.example.com/eu-declaration.pdf",
    );
  });
});
