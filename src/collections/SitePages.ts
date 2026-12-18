import type { CollectionConfig } from "payload";
export const SitePages: CollectionConfig = {
  slug: "site-pages",
  admin: { useAsTitle: "title" },
  access: { read: () => true },
  fields: [
    { name: "title", type: "text", required: true },
    { name: "slug", type: "text", required: true, unique: true },
    { name: "eyebrow", type: "text" },
    { name: "content", type: "richText" },
    { name: "published", type: "checkbox", defaultValue: false },
  ],
};