import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { InquiryForm } from "@/components/InquiryForm";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

function renderForm(props: { initialProduct?: string; sourcePage?: string } = {}) {
  return render(
    <LanguageProvider>
      <InquiryForm {...props} />
    </LanguageProvider>,
  );
}

function LanguageHarness() {
  const { setLang } = useLanguage();
  return (
    <>
      <button type="button" onClick={() => setLang("zh")}>
        switch-zh
      </button>
      <InquiryForm sourcePage="homepage" />
    </>
  );
}

describe("InquiryForm", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows validation errors and does not call the API when required fields are empty", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "Send inquiry" }));

    expect(screen.getAllByText("This field is required.")).toHaveLength(3);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.queryByText("Inquiry received")).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Your name/)).toHaveAttribute("aria-invalid", "true");
  });

  it("rejects an invalid email without calling the API", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText(/Your name/), "Anna Weber");
    await user.type(screen.getByLabelText(/^Email/), "not-an-email");
    await user.type(screen.getByLabelText(/Your requirement/), "Need cups");
    await user.click(screen.getByRole("button", { name: "Send inquiry" }));

    expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("submits to the API and only shows success after a confirmed response", async () => {
    const user = userEvent.setup();
    renderForm({ sourcePage: "homepage" });
    fetchMock.mockResolvedValueOnce(jsonResponse({ ok: true }, 201));

    await user.type(screen.getByLabelText(/Your name/), "Anna Weber");
    await user.type(screen.getByLabelText(/Company/), "Nordic Home GmbH");
    await user.type(screen.getByLabelText(/^Email/), "anna@example.de");
    await user.type(screen.getByLabelText(/Country/), "Germany");
    await user.selectOptions(screen.getByLabelText(/Product interest/), "Glass Storage Jars (ST)");
    await user.type(screen.getByLabelText(/Model codes/), "ST-012, ST-018");
    await user.type(screen.getByLabelText(/Estimated quantity/), "5,000 pcs");
    await user.type(screen.getByLabelText(/Your requirement/), "Please confirm specifications and packing.");
    await user.click(screen.getByRole("button", { name: "Send inquiry" }));

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Inquiry received"));
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("/api/inquiries");
    expect(init.method).toBe("POST");
    const body = JSON.parse(String(init.body));
    expect(body).toMatchObject({
      name: "Anna Weber",
      company: "Nordic Home GmbH",
      email: "anna@example.de",
      country: "Germany",
      interest: "Glass Storage Jars (ST)",
      models: "ST-012, ST-018",
      quantity: "5,000 pcs",
      message: "Please confirm specifications and packing.",
      language: "en",
      sourcePage: "homepage",
    });
    expect(body.product).toBe("Glass Storage Jars (ST) | ST-012, ST-018");

    expect(screen.getByLabelText(/Your name/)).toHaveValue("");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows an honest error when the server fails and never fakes success", async () => {
    const user = userEvent.setup();
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    renderForm();
    fetchMock.mockResolvedValueOnce(jsonResponse({ ok: false, error: "Unable to save inquiry" }, 500));

    await user.type(screen.getByLabelText(/Your name/), "Anna Weber");
    await user.type(screen.getByLabelText(/^Email/), "anna@example.de");
    await user.type(screen.getByLabelText(/Your requirement/), "Need cups");
    await user.click(screen.getByRole("button", { name: "Send inquiry" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Inquiry not confirmed");
    expect(screen.queryByText("Inquiry received")).not.toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Your name/)).toHaveValue("Anna Weber");
    consoleError.mockRestore();
  });

  it("treats network failure and a 200 response without ok:true as errors", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText(/Your name/), "Anna");
    await user.type(screen.getByLabelText(/^Email/), "anna@example.com");
    await user.type(screen.getByLabelText(/Your requirement/), "Hello");

    fetchMock.mockRejectedValueOnce(new Error("offline"));
    await user.click(screen.getByRole("button", { name: "Send inquiry" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Inquiry not confirmed");

    fetchMock.mockResolvedValueOnce(jsonResponse({ ok: false }, 200));
    await user.click(screen.getByRole("button", { name: "Send inquiry" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Inquiry not confirmed");
    expect(screen.queryByText("Inquiry received")).not.toBeInTheDocument();
  });

  it("pre-fills the model field for model detail pages", () => {
    renderForm({ initialProduct: "SC-004" });
    expect(screen.getByLabelText(/Model codes/)).toHaveValue("SC-004");
  });

  it("submits localized fields in Chinese", async () => {
    const user = userEvent.setup();
    render(<LanguageProvider><LanguageHarness /></LanguageProvider>);
    fetchMock.mockResolvedValueOnce(jsonResponse({ ok: true }, 201));

    await user.click(screen.getByRole("button", { name: "switch-zh" }));
    await user.type(screen.getByLabelText(/您的姓名/), "王先生");
    await user.type(screen.getByLabelText(/^邮箱/), "wang@example.cn");
    await user.selectOptions(screen.getByLabelText(/意向产品/), "玻璃储物罐（ST）");
    await user.type(screen.getByLabelText(/需求说明/), "需要样品");
    await user.click(screen.getByRole("button", { name: "发送询盘" }));

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("已收到询盘"));
    const body = JSON.parse(String((fetchMock.mock.calls[0] as [string, RequestInit])[1].body));
    expect(body.language).toBe("zh");
    expect(body.interest).toBe("玻璃储物罐（ST）");
    expect(body.message).toBe("需要样品");
  });
});
