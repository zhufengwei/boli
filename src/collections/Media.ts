import type { CollectionConfig } from "payload";

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "媒体文件", plural: "媒体库" },
  admin: {
    group: "媒体库",
    defaultColumns: ["filename", "alt", "updatedAt"],
    description:
      "图片可在媒体库中按文件夹分类管理：进入「按文件夹浏览」或列表中的文件夹操作，可自由新建、重命名、删除文件夹，并把图片移动到对应文件夹下。",
  },
  folders: true,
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
      // 旧版媒体分类（已停用），图片分类改由媒体库原生文件夹管理，保留字段避免删除数据库列。
      name: "category",
      type: "relationship",
      relationTo: "media-categories",
      label: "旧版媒体分类（已停用）",
      admin: { hidden: true },
    },
  ],
};
