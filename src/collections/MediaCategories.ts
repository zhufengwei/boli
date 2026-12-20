import type { CollectionConfig } from "payload";

export const MediaCategories: CollectionConfig = {
  slug: "media-categories",
  labels: { singular: "媒体分类", plural: "媒体分类" },
  admin: {
    hidden: true,
    useAsTitle: "name",
    defaultColumns: ["name", "sortOrder", "updatedAt"],
    group: "媒体库",
    description:
      "已停用：媒体分类已改为媒体库原生文件夹（在「媒体库 → 按文件夹浏览」中新建和管理），此集合仅保留旧数据兼容。",
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  defaultSort: "sortOrder",
  fields: [
    {
      name: "name",
      type: "text",
      label: "分类名称",
      required: true,
      unique: true,
      index: true,
    },
    {
      name: "description",
      type: "textarea",
      label: "分类说明",
    },
    {
      name: "sortOrder",
      type: "number",
      label: "排序值",
      defaultValue: 0,
      admin: { description: "数值越小越靠前。" },
    },
  ],
};
