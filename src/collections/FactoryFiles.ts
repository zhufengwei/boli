import type { CollectionConfig } from "payload";

export const FactoryFiles: CollectionConfig = {
  slug: "factory-files",
  labels: { singular: "工厂文件", plural: "工厂文件" },
  admin: {
    group: "网站管理",
    useAsTitle: "title",
    defaultColumns: ["title", "filename", "kind", "public", "updatedAt"],
    description:
      "上传工厂视频、认证体系证书、检测报告、验厂报告等。文件默认仅管理员可读取；只有明确允许对外展示的证书或报告，才勾选「允许公开访问」。请勿将客户合同、内部验厂底稿或个人信息文件设为公开。",
  },
  access: {
    read: ({ req }) =>
      req.user ? true : { public: { equals: true } },
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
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
    {
      name: "public",
      type: "checkbox",
      label: "允许公开访问",
      defaultValue: false,
      index: true,
      admin: {
        description: "默认关闭。仅当文件本身允许向所有网站访客公开时开启；页面是否展示仍由合规资料中的显示开关控制。",
      },
    },
  ],
};
