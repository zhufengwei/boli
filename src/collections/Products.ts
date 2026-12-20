import type { CollectionConfig } from "payload";
import { autoSlugFromName } from "../lib/slug";

export const Products: CollectionConfig = {
  slug: "products",
  labels: { singular: "产品", plural: "产品管理" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["heroImage", "name", "series", "published", "featured", "updatedAt"],
    defaultSort: "-updatedAt",
    group: "产品中心",
    components: {
      beforeList: ["@/components/admin/ProductCategoryFilter#ProductCategoryFilter"],
    },
    description:
      "产品管理：先完善基本信息，再补充款式图片与规格参数，最后检查发布状态。每个产品必须关联一个产品分类；网站不展示产品价格。未确认的参数请留空，不要估算。",
  },
  access: { read: () => true },
  versions: { drafts: true },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "基本信息",
          description: "维护产品名称、分类和面向采购商的产品介绍。",
          fields: [
            { name: "name", type: "text", label: "产品名称", required: true },
            {
              name: "slug",
              type: "text",
              label: "链接标识（Slug）",
              required: true,
              unique: true,
              index: true,
              admin: {
                position: "sidebar",
                description:
                  "留空时会根据产品名称自动生成（中文转拼音小写，短横线连接）；可手动修改，发布后不建议再改。",
                placeholder: "留空自动生成",
              },
              hooks: { beforeValidate: [autoSlugFromName] },
            },
            {
              // 旧版产品分类字段保留以免删除数据库列，产品分类现由「产品中心 → 产品分类」直接承担。
              name: "category",
              type: "relationship",
              relationTo: "categories",
              label: "旧版产品分类（已停用）",
              admin: { hidden: true },
            },
            {
              name: "series",
              type: "relationship",
              relationTo: "product-series",
              label: "所属产品分类",
              required: true,
              admin: {
                description:
                  "新建产品时直接选择所属产品分类，确定产品属于哪个分类。在某个产品分类下新增产品时会自动带入当前分类，也可在这里修改。",
              },
            },
            { name: "summary", type: "textarea", label: "产品摘要", admin: { description: "建议用简洁文字说明产品特点，避免未经确认的宣传承诺。" } },
            { name: "description", type: "richText", label: "详细描述" },
          ],
        },
        {
          label: "款式与图片",
          description: "一个产品可包含多个款式及多张展示图片。",
          fields: [
            { name: "heroImage", type: "upload", label: "主图", relationTo: "media" },
            {
              name: "styles",
              type: "array",
              label: "产品款式",
              labels: { singular: "款式", plural: "款式" },
              admin: {
                description:
                  "一个产品可以有多个款式。每个款式可填写名称、编号、说明并上传图片；前台产品详情页会列出所有款式。",
                initCollapsed: true,
              },
              fields: [
                { name: "name", type: "text", label: "款式名称", required: true },
                {
                  name: "code",
                  type: "text",
                  label: "款式编号",
                  admin: { description: "可选，如 KBS-1-A，用于区分不同款式。" },
                },
                { name: "image", type: "upload", label: "款式图片", relationTo: "media" },
                { name: "description", type: "textarea", label: "款式说明" },
              ],
            },
            {
              name: "gallery",
              type: "array",
              label: "产品图集",
              labels: { singular: "图集图片", plural: "图集图片" },
              admin: { initCollapsed: true },
              fields: [
                { name: "image", type: "upload", label: "图片", relationTo: "media", required: true },
                { name: "alt", type: "text", label: "图片替代文本" },
              ],
            },
          ],
        },
        {
          label: "规格与定制",
          description: "仅录入企业已确认的产品参数与起订量，不展示价格。",
          fields: [
            { name: "material", type: "text", label: "材质" },
            { name: "capacity", type: "text", label: "容量" },
            { name: "dimensions", type: "text", label: "尺寸" },
            { name: "weight", type: "text", label: "重量" },
            { name: "customization", type: "textarea", label: "定制说明" },
            {
              name: "moq",
              type: "text",
              label: "起订量（MOQ）",
              admin: { description: "仅填写企业确认的 MOQ，请勿填写估算值。" },
            },
          ],
        },
        {
          label: "发布设置",
          description: "确认资料完整、图片公开权限正确后再发布。",
          fields: [
            {
              name: "featured",
              type: "checkbox",
              label: "设为精选产品",
              defaultValue: false,
              admin: {
                position: "sidebar",
                description: "勾选并发布后，该产品会显示在首页精选产品区。",
              },
            },
            {
              name: "published",
              type: "checkbox",
              label: "已发布",
              defaultValue: false,
              admin: {
                position: "sidebar",
                description: "未勾选时产品不会在前台公开展示。",
              },
            },
          ],
        },
      ],
    },
  ],
};
