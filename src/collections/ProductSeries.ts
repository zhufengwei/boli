import type { CollectionConfig } from "payload";
import { imageUpload, localizedText, localizedTextarea } from "@/globals/fields";

export const ProductSeries: CollectionConfig = {
  slug: "product-series",
  labels: { singular: "产品系列", plural: "产品系列" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["code", "name", "sortOrder", "visible", "updatedAt"],
    group: "产品管理",
    description:
      "产品系列由后台统一管理，前台首页与产品页只展示此处已启用显示的系列。点击「新增产品系列」即可添加新板块；产品可在「产品管理 → 产品 → 所属产品系列」中挂到对应系列。排序值越小越靠前。",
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
  ],
};
