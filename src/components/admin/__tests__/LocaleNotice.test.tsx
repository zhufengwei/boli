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
    expect(note).toHaveTextContent("中英文文案字段分别保存、互不覆盖");
    expect(note).toHaveTextContent("未区分语言的通用字段");
    expect(note).toHaveTextContent("由中英文页面共用，保存后两边同时生效");
    expect(note).toHaveTextContent("当前仅编辑 English 文案");
    expect(note).toHaveTextContent("要修改简体中文文案");
    expect(note).toHaveTextContent("切换为简体中文后填写");
  });

  it("tells the editor they are editing Chinese and how to switch to English", () => {
    state.locale = { code: "zh", label: "简体中文" };
    render(<LocaleNotice />);

    const note = screen.getByRole("note", { name: "内容语言说明" });
    expect(note).toHaveTextContent("当前编辑内容语言：简体中文");
    expect(note).toHaveTextContent("当前仅编辑简体中文文案");
    expect(note).toHaveTextContent("要修改 English 文案");
    expect(note).toHaveTextContent("切换为 English 后填写");
  });
});
