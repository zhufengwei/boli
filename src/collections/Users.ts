import type { CollectionConfig } from "payload";
export const Users: CollectionConfig = {
  slug: "users",
  auth: true,
  labels: { singular: "管理员", plural: "管理员" },
  admin: { useAsTitle: "email", group: "系统设置" },
  fields: [{ name: "name", type: "text", label: "姓名" }],
};
