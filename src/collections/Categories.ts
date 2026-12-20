import type { CollectionConfig } from "payload";
import { autoSlugFromName } from "../lib/slug";

export const Categories: CollectionConfig = {
  slug: "categories",
  labels: { singular: "产品分类（旧版）", plural: "产品分类（旧版）" },
  admin: {
    hidden: true,
    useAsTitle: "name",
    defaultColumns: ["name", "slug", "updatedAt"],
    group: false,
    description:
      "已停用：产品分类统一在「产品中心 → 产品分类」管理，此集合仅保留旧数据兼容。",
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      // 保留旧版字段避免删除数据库列，不在后台显示。
      name: "series",
      type: "relationship",
      relationTo: "product-series",
      label: "旧版关联（已停用）",
      admin: { hidden: true },
    },
    { name: "name", type: "text", label: "类别名称", required: true },
    {
      name: "slug",
      type: "text",
      label: "链接标识（Slug）",
      required: true,
      unique: true,
      index: true,
      admin: { hidden: true },
      hooks: { beforeValidate: [autoSlugFromName] },
    },
    { name: "description", type: "textarea", label: "类别描述", admin: { hidden: true } },
    { name: "sortOrder", type: "number", label: "排序值", defaultValue: 0, admin: { hidden: true } },
  ],
};
