import type { CollectionBeforeDeleteHook, CollectionConfig } from "payload";
import { APIError } from "payload";
import { imageUpload, localizedText, localizedTextarea } from "@/globals/fields";

const preventDeleteWithCategories: CollectionBeforeDeleteHook = async ({ id, req }) => {
  try {
    const result = await req.payload.count({
      collection: "categories",
      where: { series: { equals: id } },
      overrideAccess: true,
    });
    if (result.totalDocs > 0) {
      throw new APIError(
        "该产品系列下还有产品分类，请先删除或移动这些产品分类后再删除系列。",
        400,
      );
    }
  } catch (error) {
    if (error instanceof APIError) throw error;
    req.payload.logger.warn({ err: error, msg: "Unable to check categories before deleting product series." });
  }
};

export const ProductSeries: CollectionConfig = {
  slug: "product-series",
  labels: { singular: "产品系列", plural: "产品系列" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["code", "name", "sortOrder", "visible", "updatedAt"],
    group: "产品中心",
    description:
      "产品系列是产品中心的第一层分类：点击系列可查看和管理该系列下的产品分类，再在产品分类下查看和管理产品。前台首页与产品页只展示此处已启用显示的系列。排序值越小越靠前。",
  },
  access: { read: () => true },
  hooks: {
    beforeDelete: [preventDeleteWithCategories],
  },
  defaultSort: "sortOrder",
  fields: [
    {
      name: "code",
      type: "text",
      label: "系列代码",
      required: true,
      unique: true,
      index: true,
      admin: {
        description: "如 SC、DC。用于页内锚点和已有型号前缀，只允许大写字母、数字和连字符。",
        placeholder: "SC",
      },
      hooks: {
        beforeValidate: [
          ({ value }) => (typeof value === "string" ? value.trim().toUpperCase() : value),
        ],
      },
      validate: (value: unknown) =>
        typeof value === "string" && /^[A-Z0-9][A-Z0-9-]*$/.test(value)
          ? true
          : "系列代码只允许大写字母、数字和连字符。",
    },
    {
      name: "name",
      type: "text",
      label: "系列名称",
      localized: true,
      required: true,
    },
    localizedTextarea("description", "系列描述"),
    imageUpload("image", "系列图片", "上传后替换默认系列线稿图标。"),
    localizedText("imageAlt", "图片替代文字（无障碍）"),
    {
      name: "sortOrder",
      type: "number",
      label: "排序值",
      defaultValue: 0,
      admin: { description: "数值越小越靠前。" },
    },
    {
      name: "visible",
      type: "checkbox",
      label: "启用显示",
      defaultValue: true,
      admin: { description: "取消勾选后，该系列不在首页和产品页显示。" },
    },
    {
      name: "categories",
      type: "join",
      label: "该系列下的产品分类",
      collection: "categories",
      on: "series",
      admin: {
        allowCreate: true,
        defaultColumns: ["name", "sortOrder", "updatedAt"],
        description:
          "该系列下的产品分类会自动显示在这里；点击某个分类即可查看和管理该分类下的产品，或直接在本系列下新增产品分类。",
      },
      access: {
        read: ({ req }) => Boolean(req.user),
      },
    },
  ],
};
