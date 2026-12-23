import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ data: {} as Record<string, unknown> | undefined }));

vi.mock("@payloadcms/ui", () => ({
  useDocumentInfo: () => ({ data: state.data }),
}));

import { InquiryTextView } from "@/components/admin/InquiryTextView";

describe("InquiryTextView", () => {
  beforeEach(() => {
    state.data = {};
  });

  it("renders inquiry fields as readable text, including the message body", () => {
    state.data = {
      name: "Local Test Buyer",
      company: "Test Import GmbH",
      email: "buyer@example.com",
      country: "Germany",
      whatsapp: "",
      product: "Single-Wall Glass Cups (SC)",
      interest: "Cold Water Kettle",
      models: "SC-004, ST-012",
      quantity: "5,000 pcs",
      language: "en",
      message: "Please confirm lead time.\nPackaging options?",
      sourcePage: "homepage",
      createdAt: "2026-12-18T08:35:10.154Z",
    };

    render(<InquiryTextView />);

    expect(screen.getByRole("heading", { name: "询盘内容" })).toBeInTheDocument();
    expect(screen.getByText("Local Test Buyer")).toBeInTheDocument();
    expect(screen.getByText("Test Import GmbH")).toBeInTheDocument();
    expect(screen.getByText("buyer@example.com")).toBeInTheDocument();
    expect(screen.getByText("SC-004, ST-012", { selector: "dd" })).toBeInTheDocument();
    expect(screen.getByText("5,000 pcs")).toBeInTheDocument();
    expect(screen.getByText(/Please confirm lead time/)).toBeInTheDocument();
    expect(screen.getByText("homepage")).toBeInTheDocument();
  });

  it("shows an empty state when no inquiry data is loaded", () => {
    render(<InquiryTextView />);
    expect(screen.getByText("暂无可展示的询盘内容。")).toBeInTheDocument();
  });
});
