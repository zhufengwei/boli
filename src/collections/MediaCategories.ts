import type { CollectionConfig } from "payload";

export const MediaCategories: CollectionConfig = {
  slug: "media-categories",
  labels: { singular: "媒体分类", plural: "媒体分类" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "sortOrder", "updatedAt"],
    group: "内容管理",
    description:
      "用于给媒体库中的图片分类。可新增、改名或调整排序；在「媒体库」上传或编辑图片时选择所属分类。",
  },
  access: { read: () => true },
  defaultSort: "sortOrder",
  fields: [
    {
      name: "name",
      type: "text",
      label: "分类名称",
      required: true,
      unique: true,
      index: true,
    },
    {
      name: "description",
      type: "textarea",
      label: "分类说明",
    },
    {
      name: "sortOrder",
      type: "number",
      label: "排序值",
      defaultValue: 0,
      admin: { description: "数值越小越靠前。" },
    },
  ],
};
