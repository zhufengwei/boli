import type { CollectionConfig } from "payload";

export const Inquiries: CollectionConfig = {
  slug: "inquiries",
  labels: { singular: "询盘", plural: "询盘记录" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "company", "country", "models", "status", "createdAt"],
    group: "客户询盘",
  },
  access: {
    // Anonymous submissions must use the validated/rate-limited Next.js endpoint.
    create: ({ req }) => Boolean(req.user),
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: "name", type: "text", label: "客户姓名", required: true },
    { name: "company", type: "text", label: "公司名称" },
    { name: "email", type: "email", label: "邮箱", required: true },
    { name: "country", type: "text", label: "国家 / 地区" },
    { name: "whatsapp", type: "text", label: "WhatsApp" },
    { name: "product", type: "text", label: "产品（合并字段）" },
    { name: "interest", type: "text", label: "意向产品分类" },
    { name: "models", type: "text", label: "意向型号" },
    { name: "quantity", type: "text", label: "预计数量" },
    { name: "language", type: "text", label: "页面语言" },
    { name: "message", type: "textarea", label: "需求内容", required: true },
    {
      name: "status",
      type: "select",
      label: "处理状态",
      defaultValue: "new",
      options: [
        { label: "新询盘", value: "new" },
        { label: "跟进中", value: "in_progress" },
        { label: "已回复", value: "replied" },
        { label: "已关闭", value: "closed" },
      ],
    },
    { name: "sourcePage", type: "text", label: "来源页面" },
  ],
};
