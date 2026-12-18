import type { CollectionConfig } from "payload";
export const Categories: CollectionConfig = {
  slug: "categories",
  labels: { singular: "产品分类", plural: "产品分类" },
  admin: { useAsTitle: "name", defaultColumns: ["name", "slug", "updatedAt"], group: "内容管理" },
  access: { read: () => true },
  fields: [
    { name: "name", type: "text", label: "分类名称", required: true },
    { name: "slug", type: "text", label: "链接标识（Slug）", required: true, unique: true, index: true },
    { name: "description", type: "textarea", label: "分类描述" },
    { name: "sortOrder", type: "number", label: "排序值", defaultValue: 0 },
  ],
};
