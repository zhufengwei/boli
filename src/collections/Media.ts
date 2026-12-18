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
    defaultColumns: ["filename", "alt", "public", "updatedAt"],
    components: {
      beforeList: ["@/components/admin/MediaPickerFolders#MediaPickerFolders"],
    },
    description:
      "媒体库按文件夹管理。新图片默认不公开，只有勾选「允许公开访问」后访客才能通过媒体 API 读取；历史图片（尚无该字段）保持原有公开行为。请勿将内部验厂底稿、客户资料或含个人信息的图片设为公开。",
  },
  folders: true,
  hooks: {
    beforeChange: [ensureMediaFolder],
  },
  access: {
    read: ({ req }) =>
      req.user
        ? true
        : {
            or: [
              { public: { equals: true } },
              // Preserve the existing public behavior of media uploaded before this field existed.
              { public: { exists: false } },
            ],
          },
  },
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
      name: "public",
      type: "checkbox",
      label: "允许公开访问",
      defaultValue: false,
      index: true,
      admin: {
        position: "sidebar",
        description: "新上传图片默认关闭。需要在网站前台展示的图片请勾选；内部图片请保持关闭。",
      },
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
