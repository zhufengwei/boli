import type { CollectionConfig } from "payload";

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "媒体文件", plural: "媒体库" },
  admin: {
    group: "媒体素材",
    defaultColumns: ["filename", "category", "alt", "updatedAt"],
    description: "上传图片后请选择媒体分类，便于按分类查找和管理素材。",
  },
  access: { read: () => true },
  upload: {
    staticDir: "media",
    imageSizes: [
      { name: "card", width: 720, height: 560, position: "centre" },
      { name: "wide", width: 1600, height: 1000, position: "centre" },
    ],
  },
  fields: [
    {
      name: "alt",
      type: "text",
      label: "图片替代文本",
      required: true,
    },
    {
      name: "category",
      type: "relationship",
      relationTo: "media-categories",
      label: "媒体分类",
      admin: {
        position: "sidebar",
        description: "分类可在「媒体素材 → 媒体分类」中维护。",
      },
    },
  ],
};
