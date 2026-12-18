import type { CollectionConfig } from "payload";
export const SitePages: CollectionConfig = {
  slug: "site-pages",
  labels: { singular: "站点页面", plural: "站点页面" },
  admin: { useAsTitle: "title", group: "内容管理" },
  access: { read: () => true },
  fields: [
    { name: "title", type: "text", label: "页面标题", required: true },
    { name: "slug", type: "text", label: "链接标识（Slug）", required: true, unique: true },
    { name: "eyebrow", type: "text", label: "页面眉题" },
    { name: "content", type: "richText", label: "页面内容" },
    { name: "published", type: "checkbox", label: "已发布", defaultValue: false },
  ],
};
