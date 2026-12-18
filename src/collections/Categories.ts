import type { CollectionBeforeDeleteHook, CollectionConfig } from "payload";
import { APIError } from "payload";
import { autoSlugFromName } from "../lib/slug";

const preventDeleteWithProducts: CollectionBeforeDeleteHook = async ({ id, req }) => {
  try {
    const result = await req.payload.count({
      collection: "products",
      where: { category: { equals: id } },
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
    req.payload.logger.warn({ err: error, msg: "Unable to check products before deleting category." });
  }
};

export const Categories: CollectionConfig = {
  slug: "categories",
  labels: { singular: "产品分类", plural: "产品分类" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "series", "sortOrder", "updatedAt"],
    group: false,
    description:
      "产品分类归属某个产品系列，每个产品再归属一个产品分类。请在「产品中心 → 产品系列」中点击系列，进入该系列下的产品分类；再点击分类查看和管理其下的产品。",
  },
  access: { read: () => true },
  hooks: {
    beforeDelete: [preventDeleteWithProducts],
  },
  defaultSort: "sortOrder",
  fields: [
    {
      name: "series",
      type: "relationship",
      relationTo: "product-series",
      label: "所属产品系列",
      required: true,
      admin: {
        description:
          "该产品分类归属的产品系列。在「产品系列」编辑页下方新增分类时会自动带入当前系列。",
      },
    },
    { name: "name", type: "text", label: "分类名称", required: true },
    {
      name: "slug",
      type: "text",
      label: "链接标识（Slug）",
      required: true,
      unique: true,
      index: true,
      admin: {
        description:
          "留空时会根据分类名称自动生成（中文转拼音小写，短横线连接）；可手动修改，发布后不建议再改。",
        placeholder: "留空自动生成",
      },
      hooks: { beforeValidate: [autoSlugFromName] },
    },
    { name: "description", type: "textarea", label: "分类描述" },
    { name: "sortOrder", type: "number", label: "排序值", defaultValue: 0, admin: { description: "数值越小越靠前。" } },
    {
      name: "products",
      type: "join",
      label: "该分类下的产品",
      collection: "products",
      on: "category",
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
