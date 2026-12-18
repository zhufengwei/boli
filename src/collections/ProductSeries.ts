import type { CollectionConfig } from "payload";
import { imageUpload, localizedText, localizedTextarea } from "@/globals/fields";

export const ProductSeries: CollectionConfig = {
  slug: "product-series",
  labels: { singular: "产品系列", plural: "产品系列" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["code", "name", "sortOrder", "visible", "updatedAt"],
    group: "产品中心",
    description:
      "产品系列是产品中心的唯一归类：每个产品归属一个系列，并显示在本系列编辑页下方；前台首页与产品页只展示此处已启用显示的系列。排序值越小越靠前。",
  },
  access: { read: () => true },
  defaultSort: "sortOrder",
  fields: [
    {
      name: "code",
      type: "text",
      label: "系列代码",
      required: true,
      unique: true,
      index: true,
      admin: {
        description: "如 SC、DC。用于页内锚点和已有型号前缀，只允许大写字母、数字和连字符。",
        placeholder: "SC",
      },
      hooks: {
        beforeValidate: [
          ({ value }) => (typeof value === "string" ? value.trim().toUpperCase() : value),
        ],
      },
      validate: (value: unknown) =>
        typeof value === "string" && /^[A-Z0-9][A-Z0-9-]*$/.test(value)
          ? true
          : "系列代码只允许大写字母、数字和连字符。",
    },
    {
      name: "name",
      type: "text",
      label: "系列名称",
      localized: true,
      required: true,
    },
    localizedTextarea("description", "系列描述"),
    imageUpload("image", "系列图片", "上传后替换默认系列线稿图标。"),
    localizedText("imageAlt", "图片替代文字（无障碍）"),
    {
      name: "sortOrder",
      type: "number",
      label: "排序值",
      defaultValue: 0,
      admin: { description: "数值越小越靠前。" },
    },
    {
      name: "visible",
      type: "checkbox",
      label: "启用显示",
      defaultValue: true,
      admin: { description: "取消勾选后，该系列不在首页和产品页显示。" },
    },
    {
      name: "products",
      type: "join",
      label: "该系列下的产品",
      collection: "products",
      on: "series",
      admin: {
        allowCreate: true,
        defaultColumns: ["name", "published", "featured", "updatedAt"],
        description:
          "该系列下的产品会自动显示在这里；可点击产品编辑（含多个款式），或直接在本系列下新增产品（需勾选「已发布」才会在前台显示）。",
      },
      access: {
        read: ({ req }) => Boolean(req.user),
      },
    },
  ],
};
