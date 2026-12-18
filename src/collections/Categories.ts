import type { CollectionConfig } from "payload";
import { autoSlugFromName } from "../lib/slug";
export const Categories: CollectionConfig = {
  slug: "categories",
  labels: { singular: "产品类别", plural: "产品类别管理" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "slug", "updatedAt"],
    group: "产品中心",
    description:
      "产品类别用于归类「产品中心 → 产品」，不会单独显示在首页。每个类别下的产品会自动显示在编辑页下方；首页产品系列板块请在「产品中心 → 产品系列」中维护。",
  },
  access: { read: () => true },
  fields: [
    { name: "name", type: "text", label: "类别名称", required: true },
    {
      name: "slug",
      type: "text",
      label: "链接标识（Slug）",
      required: true,
      unique: true,
      index: true,
      admin: {
        description:
          "留空时会根据类别名称自动生成（中文转拼音小写，短横线连接）；可手动修改，发布后不建议再改。",
        placeholder: "留空自动生成",
      },
      hooks: { beforeValidate: [autoSlugFromName] },
    },
    { name: "description", type: "textarea", label: "类别描述" },
    { name: "sortOrder", type: "number", label: "排序值", defaultValue: 0 },
    {
      name: "products",
      type: "join",
      label: "该类别下的产品",
      collection: "products",
      on: "category",
      admin: {
        allowCreate: true,
        defaultColumns: ["name", "series", "published", "featured"],
        description:
          "该类别下的产品会自动显示在这里；可点击产品进行编辑，或直接在此类别下新增产品（仍需勾选「已发布」才会在前台显示）。",
      },
      access: {
        read: ({ req }) => Boolean(req.user),
      },
    },
  ],
};
