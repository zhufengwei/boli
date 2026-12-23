import type { CollectionBeforeChangeHook, CollectionConfig } from "payload";

const ensureMediaFolder: CollectionBeforeChangeHook = async ({ data, req }) => {
  if (data.folder) return data;
  const payload = req.payload;
  const existing = await payload.find({
    collection: "payload-folders",
    where: { name: { equals: "未分类" } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  let folderId = existing.docs[0]?.id;
  if (!folderId) {
    const created = await payload.create({
      collection: "payload-folders",
      data: { name: "未分类", folderType: ["media"] },
      overrideAccess: true,
    });
    folderId = created.id;
  }
  return { ...data, folder: folderId };
};

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "媒体文件", plural: "媒体库" },
  admin: {
    group: "媒体库",
    defaultColumns: ["filename", "alt", "updatedAt"],
    components: {
      beforeList: ["@/components/admin/MediaPickerFolders#MediaPickerFolders"],
    },
    description:
      "媒体库按文件夹管理：默认进入文件夹视图，点击文件夹即可进入查看该文件夹下的子文件夹与图片（左上角可返回上级）。点击「创建文件夹」可新建分类文件夹；上传或编辑图片时可选择所属文件夹，未指定时自动归入「未分类」。",
  },
  folders: true,
  defaultSort: "-createdAt",
  hooks: {
    beforeChange: [ensureMediaFolder],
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
      // 旧版媒体分类（已停用），图片分类改由媒体库原生文件夹管理，保留字段避免删除数据库列。
      name: "category",
      type: "relationship",
      relationTo: "media-categories",
      label: "旧版媒体分类（已停用）",
      admin: { hidden: true },
    },
  ],
};
