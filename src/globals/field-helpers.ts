import type { Field, Validate } from "payload";
import { localizedText, localizedTextarea } from "./fields";

interface SourceFieldOptions {
  prefix: string;
  label: string;
  relationTo: "media" | "factory-files";
  uploadLabel: string;
  defaultSource?: "upload" | "external";
  optional?: boolean;
  uploadDescription?: string;
  externalDescription?: string;
}

/**
 * Pair of options for every file/image field: either upload a file (to Media or
 * Factory files) or point to an external URL. The `*Source` selector controls
 * which input is shown and required.
 */
export function sourceFields({
  prefix,
  label,
  relationTo,
  uploadLabel,
  defaultSource = "upload",
  optional = false,
  uploadDescription,
  externalDescription,
}: SourceFieldOptions): Field[] {
  const sourceName = `${prefix}Source`;
  const uploadName = `${prefix}Upload`;
  const externalName = `${prefix}ExternalUrl`;

  const validateUpload: Validate = (value, { siblingData }) => {
    const source = (siblingData?.[sourceName] as string | undefined) ?? defaultSource;
    if (source !== "upload") return true;
    if (optional && !value) return true;
    return value ? true : "请上传文件";
  };

  const validateExternal: Validate = (value, { siblingData }) => {
    const source = (siblingData?.[sourceName] as string | undefined) ?? defaultSource;
    if (source !== "external") return true;
    if (typeof value !== "string" || !value.trim()) {
      return optional ? true : "请填写外部链接";
    }
    try {
      const url = new URL(value.trim());
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        return "请输入 http 或 https 开头的链接";
      }
      return true;
    } catch {
      return "请输入有效的链接地址";
    }
  };

  return [
    {
      name: sourceName,
      type: "select",
      label: `${label}来源`,
      defaultValue: defaultSource,
      options: [
        { label: "上传文件", value: "upload" },
        { label: "外部链接", value: "external" },
      ],
      admin: {
        description: `选择「上传文件」从后台文件库上传，或选择「外部链接」填写公开可访问的 URL。`,
      },
    },
    {
      name: uploadName,
      type: "upload",
      relationTo,
      label: uploadLabel,
      admin: {
        condition: (_data, siblingData) =>
          ((siblingData?.[sourceName] as string | undefined) ?? defaultSource) === "upload",
        ...(uploadDescription ? { description: uploadDescription } : {}),
      },
      validate: validateUpload,
    },
    {
      name: externalName,
      type: "text",
      label: "外部链接",
      admin: {
        condition: (_data, siblingData) => siblingData?.[sourceName] === "external",
        description:
          externalDescription ?? "填写可公开访问的完整链接（以 http:// 或 https:// 开头）。",
      },
      validate: validateExternal,
    },
  ];
}

export function moduleTextFields(withEmpty = false): Field[] {
  return [
    localizedText("title", "模块标题"),
    localizedTextarea("lead", "模块导语"),
    ...(withEmpty ? [localizedText("empty", "无内容时提示")] : []),
    localizedTextarea("note", "底部说明"),
  ];
}

export function statusItemsArray(name: string, label: string, hidden = false): Field {
  return {
    name,
    type: "array",
    label,
    labels: { singular: "条目", plural: "条目" },
    admin: hidden ? { hidden: true } : { initCollapsed: true },
    fields: [
      localizedText("title", "标题", undefined, true),
      localizedTextarea("body", "正文", undefined, true),
      localizedText("status", "状态标签", "可留空；填写 pending 时前台自动显示当前语言的「待补充」。"),
    ],
  };
}
