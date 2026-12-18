import type { CollectionConfig } from "payload";
export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "媒体文件", plural: "媒体库" },
  admin: { group: "内容管理" },
  access: { read: () => true },
  upload: {
    staticDir: "media",
    imageSizes: [
      { name: "card", width: 720, height: 560, position: "centre" },
      { name: "wide", width: 1600, height: 1000, position: "centre" },
    ],
  },
  fields: [{ name: "alt", type: "text", label: "图片替代文本", required: true }],
};
