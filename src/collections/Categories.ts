import type { CollectionConfig } from "payload";
import { autoSlugFromName } from "../lib/slug";
export const Categories: CollectionConfig = {
  slug: "categories",
  labels: { singular: "产品分类（产品库）", plural: "产品分类（产品库）" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "slug", "updatedAt"],
    group: "内容管理",
    description:
      "用于产品库中产品所属的分类，不会单独显示在首页。首页产品系列板块请在「网站管理 → 产品系列」中维护，并在「内容管理 → 产品」中选择所属产品系列。",
  },
  access: { read: () => true },
  fields: [
    { name: "name", type: "text", label: "分类名称", required: true },
    {
      name: "slug",
      type: "text",
      label: "链接标识（Slug）",
      required: true,
      unique: true,
      index: true,
      admin: {
        description:
          "留空时会根据分类名称自动生成（中文转拼音小写，短横线连接）；可手动修改，发布后不建议再改。",
        placeholder: "留空自动生成",
      },
      hooks: { beforeValidate: [autoSlugFromName] },
    },
    { name: "description", type: "textarea", label: "分类描述" },
    { name: "sortOrder", type: "number", label: "排序值", defaultValue: 0 },
  ],
};
