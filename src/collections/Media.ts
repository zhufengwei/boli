import type { CollectionConfig } from "payload";

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "媒体文件", plural: "媒体库" },
  admin: {
    group: "媒体库",
    defaultColumns: ["filename", "alt", "updatedAt"],
    description:
      "默认「所有媒体库」显示全部图片缩略图；点击「按文件夹」可按文件夹分类查看。点击「创建文件夹」可自由新建、重命名、删除文件夹；上传或编辑图片时请在文件夹（Folder）字段选择所属文件夹，在某个文件夹内新增会自动归入该文件夹。未放入文件夹的图片只在「所有媒体库」中显示。",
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
