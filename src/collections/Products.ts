import type { CollectionConfig } from "payload";
import { autoSlugFromName } from "../lib/slug";
export const Products: CollectionConfig = {
  slug: "products",
  labels: { singular: "产品", plural: "产品" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "series", "published", "featured", "updatedAt"],
    group: "产品中心",
    description:
      "每个产品必须选择所属产品类别；所属产品系列可选，用于决定产品在首页哪个系列板块显示。需勾选「已发布」；勾选「首页推荐」还会显示在首页推荐产品区。",
  },
  access: { read: () => true },
  versions: { drafts: true },
  fields: [
    { name: "name", type: "text", label: "产品名称", required: true },
    {
      name: "slug",
      type: "text",
      label: "链接标识（Slug）",
      required: true,
      unique: true,
      index: true,
      admin: {
        description:
          "留空时会根据产品名称自动生成（中文转拼音小写，短横线连接）；可手动修改，发布后不建议再改。",
        placeholder: "留空自动生成",
      },
      hooks: { beforeValidate: [autoSlugFromName] },
    },
    {
      name: "category",
      type: "relationship",
      label: "所属产品类别",
      relationTo: "categories",
      required: true,
      admin: {
        description: "产品会归入所选产品类别，并显示在该类别的「该类别下的产品」列表中。",
      },
    },
    {
      name: "series",
      type: "relationship",
      relationTo: "product-series",
      label: "所属产品系列",
      admin: {
        position: "sidebar",
        description:
          "选择后，该产品会显示在首页对应产品系列板块中（需勾选「已发布」）。产品系列可在「产品中心 → 产品系列」中维护。",
      },
    },
    { name: "summary", type: "textarea", label: "产品摘要" },
    { name: "description", type: "richText", label: "详细描述" },
    { name: "heroImage", type: "upload", label: "主图", relationTo: "media" },
    {
      name: "gallery",
      type: "array",
      label: "产品图集",
      labels: { singular: "图集图片", plural: "图集图片" },
      fields: [
        { name: "image", type: "upload", label: "图片", relationTo: "media", required: true },
        { name: "alt", type: "text", label: "图片替代文本" },
      ],
    },
    { name: "material", type: "text", label: "材质" },
    { name: "capacity", type: "text", label: "容量" },
    { name: "dimensions", type: "text", label: "尺寸" },
    { name: "weight", type: "text", label: "重量" },
    { name: "customization", type: "textarea", label: "定制说明" },
    {
      name: "moq",
      type: "text",
      label: "起订量（MOQ）",
      admin: { description: "仅填写企业确认的 MOQ，请勿填写估算值。" },
    },
    { name: "featured", type: "checkbox", label: "首页推荐", defaultValue: false },
    { name: "published", type: "checkbox", label: "已发布", defaultValue: false },
  ],
};
