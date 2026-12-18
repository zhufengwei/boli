import type { CollectionConfig } from "payload";
import { autoSlugFromName } from "../lib/slug";
export const Products: CollectionConfig = {
  slug: "products",
  labels: { singular: "产品", plural: "产品" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "series", "published", "featured", "updatedAt"],
    group: false,
    description:
      "产品统一在「产品中心 → 产品系列」下管理：每个产品必须归属一个产品系列。需勾选「已发布」；勾选「首页推荐」还会显示在首页推荐产品区。",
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
      // 旧版产品分类（已合并到产品系列），保留字段避免删除数据库列。
      name: "category",
      type: "relationship",
      label: "旧版产品分类（已停用）",
      relationTo: "categories",
      admin: { hidden: true },
    },
    {
      name: "series",
      type: "relationship",
      relationTo: "product-series",
      label: "所属产品系列",
      required: true,
      admin: {
        description:
          "每个产品必须归属一个产品系列，会显示在该产品的「所属产品系列」以及首页对应系列板块中。产品系列可在「产品中心 → 产品系列」中维护。",
      },
    },
    { name: "summary", type: "textarea", label: "产品摘要" },
    { name: "description", type: "richText", label: "详细描述" },
    { name: "heroImage", type: "upload", label: "主图", relationTo: "media" },
    {
      name: "styles",
      type: "array",
      label: "产品款式",
      labels: { singular: "款式", plural: "款式" },
      admin: {
        description:
          "一个产品可以有多个款式。每个款式可填写名称、编号、说明并上传图片；前台产品详情页会列出所有款式。",
      },
      fields: [
        { name: "name", type: "text", label: "款式名称", required: true },
        {
          name: "code",
          type: "text",
          label: "款式编号",
          admin: { description: "可选，如 KBS-1-A，用于区分不同款式。" },
        },
        { name: "image", type: "upload", label: "款式图片", relationTo: "media" },
        { name: "description", type: "textarea", label: "款式说明" },
      ],
    },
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
