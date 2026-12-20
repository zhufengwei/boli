import type { CollectionConfig } from "payload";

export const FactoryFiles: CollectionConfig = {
  slug: "factory-files",
  labels: { singular: "工厂文件", plural: "工厂文件" },
  admin: {
    group: "网站管理",
    useAsTitle: "title",
    defaultColumns: ["title", "filename", "kind", "updatedAt"],
    description:
      "上传工厂视频、认证体系证书、检测报告 PDF、验厂报告 PDF、出口标准文件等。工厂页面中的各文件字段既可以直接引用这里上传的文件，也可以切换为填写外部链接。",
  },
  defaultSort: "-createdAt",
  access: { read: () => true },
  upload: {
    staticDir: "media/factory-files",
  },
  fields: [
    {
      name: "title",
      type: "text",
      label: "文件名称（后台备注）",
      required: true,
      admin: {
        description: "用于后台识别，例如：KBS-1 LFGB 检测报告。",
      },
    },
    {
      name: "kind",
      type: "select",
      label: "文件类型",
      defaultValue: "other",
      options: [
        { label: "工厂视频", value: "video" },
        { label: "认证体系证书", value: "certificate" },
        { label: "检测报告", value: "report" },
        { label: "验厂报告", value: "audit" },
        { label: "出口标准文件", value: "standard" },
        { label: "其他", value: "other" },
      ],
    },
  ],
};
