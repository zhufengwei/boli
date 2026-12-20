import type { CollectionConfig } from "payload";
import { autoSlugFromTitle } from "../lib/slug";
export const SitePages: CollectionConfig = {
  slug: "site-pages",
  labels: { singular: "站点页面", plural: "站点页面" },
  admin: { useAsTitle: "title", group: "网站管理" },
  access: {
    read: ({ req }) =>
      req.user ? true : { published: { equals: true } },
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: "title", type: "text", label: "页面标题", required: true },
    {
      name: "slug",
      type: "text",
      label: "链接标识（Slug）",
      required: true,
      unique: true,
      admin: {
        description:
          "留空时会根据页面标题自动生成（中文转拼音小写，短横线连接）；可手动修改，发布后不建议再改。",
        placeholder: "留空自动生成",
      },
      hooks: { beforeValidate: [autoSlugFromTitle] },
    },
    { name: "eyebrow", type: "text", label: "页面眉题" },
    { name: "content", type: "richText", label: "页面内容" },
    { name: "published", type: "checkbox", label: "已发布", defaultValue: false },
  ],
};
