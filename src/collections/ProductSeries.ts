import type { CollectionBeforeDeleteHook, CollectionConfig } from "payload";
import { APIError } from "payload";
import { imageUpload, localizedText, localizedTextarea } from "@/globals/fields";

const preventDeleteWithProducts: CollectionBeforeDeleteHook = async ({ id, req }) => {
  try {
    const result = await req.payload.count({
      collection: "products",
      where: { series: { equals: id } },
      overrideAccess: true,
    });
    if (result.totalDocs > 0) {
      throw new APIError(
        "该产品分类下还有产品，请先删除或移动这些产品后再删除分类。",
        400,
      );
    }
  } catch (error) {
    if (error instanceof APIError) throw error;
    req.payload.logger.error({
      err: error,
      msg: "Unable to verify product references before deleting product series; deletion blocked.",
    });
    throw new APIError(
      "暂时无法确认该分类是否仍有关联产品，请稍后重试；为避免误删，本次操作已取消。",
      503,
    );
  }
};

export const ProductSeries: CollectionConfig = {
  slug: "product-series",
  labels: { singular: "产品分类", plural: "产品分类" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["code", "name", "sortOrder", "visible", "updatedAt"],
    group: "产品中心",
    description:
      "产品中心下的产品分类：每个产品归属一个产品分类。点击分类可查看和管理该分类下的产品；前台首页与产品页只展示此处已启用显示的分类。排序值越小越靠前。",
  },
  access: {
    read: ({ req }) =>
      req.user ? true : { visible: { equals: true } },
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    beforeDelete: [preventDeleteWithProducts],
  },
  defaultSort: "sortOrder",
  fields: [
    {
      name: "code",
      type: "text",
      label: "分类代码",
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
          : "分类代码只允许大写字母、数字和连字符。",
    },
    {
      name: "name",
      type: "text",
      label: "分类名称",
      localized: true,
      required: true,
    },
    localizedTextarea("description", "分类描述"),
    imageUpload("image", "分类图片", "上传后替换默认分类线稿图标。"),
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
      admin: { description: "取消勾选后，该分类不在首页和产品页显示。" },
    },
    {
      name: "products",
      type: "join",
      label: "该分类下的产品",
      collection: "products",
      on: "series",
      admin: {
        allowCreate: true,
        defaultColumns: ["name", "published", "featured", "updatedAt"],
        description:
          "该分类下的产品会自动显示在这里；可点击产品编辑（含多个款式），或直接在本分类下新增产品（需勾选「已发布」才会在前台显示）。",
      },
      access: {
        read: ({ req }) => Boolean(req.user),
      },
    },
  ],
};
