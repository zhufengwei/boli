"use client";

import { useLocale } from "@payloadcms/ui";

type LocaleInfo = {
  code?: string;
  label?: string;
};

/**
 * 后台内容语言提示：明确当前正在编辑的是哪套语言内容，
 * 避免在 English 环境填写后误以为中文页面也会同步更新。
 */
export function LocaleNotice() {
  const locale = useLocale() as LocaleInfo | undefined;
  const code = locale?.code || "en";
  const label = code === "zh" ? "简体中文" : locale?.label || code;
  const other = code === "zh" ? "English" : "简体中文";
  const currentInSentence = code === "zh" ? label : ` ${label} `;
  const otherInSentence = code === "zh" ? ` ${other} ` : other;

  return (
    <aside className="locale-edit-notice" role="note" aria-label="内容语言说明">
      <span className="locale-edit-notice__current">
        当前编辑内容语言：<strong>{label}</strong>
      </span>
      <span className="locale-edit-notice__hint">
        中英文文案字段分别保存、互不覆盖；未区分语言的通用字段（如图片/文件、联系方式、企业名称、显示开关等）由中英文页面共用，保存后两边同时生效。当前仅编辑{currentInSentence}文案；要修改{otherInSentence}文案，请点击右上角「语言环境」切换为{otherInSentence}后填写，并再次点击「保存」。
      </span>
    </aside>
  );
}
