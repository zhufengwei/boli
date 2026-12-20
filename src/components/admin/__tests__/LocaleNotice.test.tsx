import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ locale: { code: "en", label: "English" } }));

vi.mock("@payloadcms/ui", () => ({
  useLocale: () => state.locale,
}));

import { LocaleNotice } from "@/components/admin/LocaleNotice";

describe("LocaleNotice", () => {
  beforeEach(() => {
    state.locale = { code: "en", label: "English" };
  });

  it("tells the editor they are editing English and how to switch to Chinese", () => {
    render(<LocaleNotice />);

    const note = screen.getByRole("note", { name: "内容语言说明" });
    expect(note).toHaveTextContent("当前编辑内容语言：English");
    expect(note).toHaveTextContent("保存后只更新 English 页面");
    expect(note).toHaveTextContent("要修改简体中文内容");
    expect(note).toHaveTextContent("切换为简体中文后填写");
  });

  it("tells the editor they are editing Chinese and how to switch to English", () => {
    state.locale = { code: "zh", label: "简体中文" };
    render(<LocaleNotice />);

    const note = screen.getByRole("note", { name: "内容语言说明" });
    expect(note).toHaveTextContent("当前编辑内容语言：简体中文");
    expect(note).toHaveTextContent("保存后只更新简体中文页面");
    expect(note).toHaveTextContent("要修改 English 内容");
    expect(note).toHaveTextContent("切换为 English 后填写");
  });
});
