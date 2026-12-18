import type { CollectionConfig } from "payload";
import { findModelByCode } from "../lib/catalog";
import { localizedText, localizedTextarea } from "../globals/fields";

export const ModelImages: CollectionConfig = {
  slug: "model-images",
  labels: { singular: "产品型号图", plural: "产品型号图" },
  admin: {
    useAsTitle: "modelCode",
    defaultColumns: ["modelCode", "image", "updatedAt"],
    group: "产品中心",
    description:
      "为产品内页的型号上传对应产品图。型号代码需与产品目录一致（如 SC-001），保存后对应产品内页黑色展示框下方立即显示。",
  },
  access: { read: () => true },
  fields: [
    {
      name: "modelCode",
      type: "text",
      label: "型号代码",
      required: true,
      unique: true,
      index: true,
      admin: {
        placeholder: "SC-001",
        description: "例如 SC-001，需为产品目录中已有的型号。",
      },
      hooks: {
        beforeValidate: [
          ({ value }) => (typeof value === "string" ? value.trim().toUpperCase() : value),
        ],
      },
      validate: (value: unknown) =>
        typeof value === "string" && findModelByCode(value)
          ? true
          : "请填写产品目录中存在的型号代码，例如 SC-001。",
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      label: "产品图片",
      required: true,
      admin: {
        description:
          "上传后显示在产品内页黑色展示框下方；如上传的是示意图，请在图片说明中注明非实拍。",
      },
    },
    localizedText(
      "alt",
      "图片替代文字（无障碍）",
      "留空时使用“型号代码 + 产品图片”的默认说明。",
    ),
    localizedTextarea("caption", "图片说明", "可填写如“示意渲染图 — 非实拍”等说明；留空则不显示。"),
  ],
};
