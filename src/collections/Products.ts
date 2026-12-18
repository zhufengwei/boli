import type { CollectionConfig } from "payload";
export const Products: CollectionConfig = {
  slug: "products",
  admin: { useAsTitle: "name", defaultColumns: ["name", "category", "featured", "updatedAt"] },
  access: { read: () => true },
  versions: { drafts: true },
  fields: [
    { name: "name", type: "text", required: true },
    { name: "slug", type: "text", required: true, unique: true, index: true },
    { name: "category", type: "relationship", relationTo: "categories", required: true },
    { name: "summary", type: "textarea" },
    { name: "description", type: "richText" },
    { name: "heroImage", type: "upload", relationTo: "media" },
    { name: "gallery", type: "array", fields: [{ name: "image", type: "upload", relationTo: "media", required: true }, { name: "alt", type: "text" }] },
    { name: "material", type: "text" },
    { name: "capacity", type: "text" },
    { name: "dimensions", type: "text" },
    { name: "weight", type: "text" },
    { name: "customization", type: "textarea" },
    { name: "moq", type: "text", admin: { description: "Customer-confirmed MOQ only. Do not publish an estimate." } },
    { name: "featured", type: "checkbox", defaultValue: false },
    { name: "published", type: "checkbox", defaultValue: false },
  ],
};