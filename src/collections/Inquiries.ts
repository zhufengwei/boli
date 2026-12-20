import type { CollectionConfig } from "payload";

export const Inquiries: CollectionConfig = {
  slug: "inquiries",
  labels: { singular: "询盘", plural: "询盘记录" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["status", "name", "company", "country", "email", "models", "quantity", "createdAt"],
    group: "客户询盘",
    description: "按最新提交时间查看客户需求。建议先核对国家、公司、产品型号和数量，再更新处理状态；客户联系方式与需求内容仅用于业务跟进。",
  },
  defaultSort: "-createdAt",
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
      admin: { position: "sidebar", description: "处理后及时更新状态，便于团队识别待跟进询盘。" },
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
