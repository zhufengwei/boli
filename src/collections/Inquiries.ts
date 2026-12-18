import type { CollectionConfig } from "payload";

export const Inquiries: CollectionConfig = {
  slug: "inquiries",
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "company", "country", "models", "status", "createdAt"],
  },
  access: {
    create: () => true,
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: "name", type: "text", required: true },
    { name: "company", type: "text" },
    { name: "email", type: "email", required: true },
    { name: "country", type: "text" },
    { name: "whatsapp", type: "text" },
    { name: "product", type: "text" },
    { name: "interest", type: "text" },
    { name: "models", type: "text" },
    { name: "quantity", type: "text" },
    { name: "language", type: "text" },
    { name: "message", type: "textarea", required: true },
    {
      name: "status",
      type: "select",
      defaultValue: "new",
      options: [
        { label: "New", value: "new" },
        { label: "In progress", value: "in_progress" },
        { label: "Replied", value: "replied" },
        { label: "Closed", value: "closed" },
      ],
    },
    { name: "sourcePage", type: "text" },
  ],
};
