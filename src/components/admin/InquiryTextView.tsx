"use client";

import { useDocumentInfo } from "@payloadcms/ui";

type InquiryData = Record<string, unknown>;

function text(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}

function formatSubmittedAt(value: unknown): string {
  const raw = text(value);
  if (!raw) return "";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  try {
    return new Intl.DateTimeFormat("zh-CN", {
      timeZone: "Asia/Shanghai",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
  } catch {
    return raw;
  }
}

type Row = { label: string; value: string };

function RowList({ rows }: { rows: Row[] }) {
  return (
    <dl className="inquiry-text-view__grid">
      {rows.map((row) => (
        <div className="inquiry-text-view__item" key={row.label}>
          <dt className="inquiry-text-view__label">{row.label}</dt>
          <dd className="inquiry-text-view__value">{row.value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * 后台询盘详情：把网站表单提交的询盘内容以只读文本展示，
 * 避免在常规输入框中误改客户原始信息；处理状态仍由下方状态字段编辑。
 */
export function InquiryTextView() {
  const { data } = useDocumentInfo();
  const inquiry = (data ?? {}) as InquiryData;

  const contactRows: Row[] = [
    { label: "客户姓名", value: text(inquiry.name) },
    { label: "公司名称", value: text(inquiry.company) },
    { label: "邮箱", value: text(inquiry.email) },
    { label: "国家 / 地区", value: text(inquiry.country) },
    { label: "WhatsApp", value: text(inquiry.whatsapp) },
  ];

  const detailRows: Row[] = (
    [
      ["产品", text(inquiry.product)],
      ["意向产品分类", text(inquiry.interest)],
      ["意向型号", text(inquiry.models)],
      ["预计数量", text(inquiry.quantity)],
      ["页面语言", text(inquiry.language)],
      ["来源页面", text(inquiry.sourcePage)],
      ["提交时间", formatSubmittedAt(inquiry.createdAt)],
    ] as Array<[string, string]>
  )
    .filter(([, value]) => Boolean(value))
    .map(([label, value]) => ({ label, value }));

  const message = text(inquiry.message);
  const hasContent = Boolean(text(inquiry.name) || text(inquiry.email) || message);

  if (!hasContent) {
    return (
      <section className="inquiry-text-view inquiry-text-view--empty" aria-label="询盘内容">
        <p className="inquiry-text-view__empty">暂无可展示的询盘内容。</p>
      </section>
    );
  }

  return (
    <section className="inquiry-text-view" aria-label="询盘内容">
      <header className="inquiry-text-view__head">
        <h2 className="inquiry-text-view__title">询盘内容</h2>
        <span className="inquiry-text-view__hint">来自网站表单 · 只读展示</span>
      </header>

      <RowList rows={contactRows} />

      {detailRows.length > 0 && (
        <div className="inquiry-text-view__section">
          <RowList rows={detailRows} />
        </div>
      )}

      <div className="inquiry-text-view__section">
        <p className="inquiry-text-view__label">需求内容</p>
        <p className="inquiry-text-view__message">{message || "—"}</p>
      </div>
    </section>
  );
}
