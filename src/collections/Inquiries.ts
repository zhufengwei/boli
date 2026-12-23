import type { CollectionConfig } from "payload";

export const Inquiries: CollectionConfig = {
  slug: "inquiries",
  labels: { singular: "询盘", plural: "询盘记录" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["status", "name", "company", "country", "email", "models", "quantity", "createdAt"],
    group: "客户询盘",
    description:
      "询盘来自网站表单，后台以文本方式只读展示；在此仅可更新处理状态。列表按最新提交时间显示，建议先核对国家、公司、产品型号和数量，再更新处理状态；客户联系方式与需求内容仅用于业务跟进。",
  },
  defaultSort: "-createdAt",
  access: {
    // 询盘只由网站表单接口写入；后台不提供手动创建，避免绕过校验或意外录入。
    create: () => false,
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: "inquiryText",
      type: "ui",
      admin: {
        components: {
          Field: "@/components/admin/InquiryTextView#InquiryTextView",
        },
        disableListColumn: true,
      },
    },
    { name: "name", type: "text", label: "客户姓名", required: true, admin: { hidden: true } },
    { name: "company", type: "text", label: "公司名称", admin: { hidden: true } },
    { name: "email", type: "email", label: "邮箱", required: true, admin: { hidden: true } },
    { name: "country", type: "text", label: "国家 / 地区", admin: { hidden: true } },
    { name: "whatsapp", type: "text", label: "WhatsApp", admin: { hidden: true } },
    { name: "product", type: "text", label: "产品（合并字段）", admin: { hidden: true } },
    { name: "interest", type: "text", label: "意向产品分类", admin: { hidden: true } },
    { name: "models", type: "text", label: "意向型号", admin: { hidden: true } },
    { name: "quantity", type: "text", label: "预计数量", admin: { hidden: true } },
    { name: "language", type: "text", label: "页面语言", admin: { hidden: true } },
    { name: "message", type: "textarea", label: "需求内容", required: true, admin: { hidden: true } },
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
    { name: "sourcePage", type: "text", label: "来源页面", admin: { hidden: true } },
  ],
};
