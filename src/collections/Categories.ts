import type { CollectionConfig } from "payload";
export const Categories: CollectionConfig = {
  slug: "categories",
  labels: { singular: "产品分类（产品库）", plural: "产品分类（产品库）" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "slug", "updatedAt"],
    group: "内容管理",
    description:
      "用于产品库中产品所属的分类，目前不会显示在首页。首页展示的产品系列请在「网站管理 → 首页产品系列」中维护。",
  },
  access: { read: () => true },
  fields: [
    { name: "name", type: "text", label: "分类名称", required: true },
    { name: "slug", type: "text", label: "链接标识（Slug）", required: true, unique: true, index: true },
    { name: "description", type: "textarea", label: "分类描述" },
    { name: "sortOrder", type: "number", label: "排序值", defaultValue: 0 },
  ],
};
