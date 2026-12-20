import type { GlobalConfig } from "payload";
import { localizedText, localizedTextarea } from "./fields";
import { moduleTextFields, sourceFields, statusItemsArray } from "./field-helpers";

export const QualityPage: GlobalConfig = {
  slug: "quality-page",
  label: "质量页面",
  admin: {
    group: "网站管理",
    description:
      "维护前台 /quality-control 质量页面：首屏、质量方针、质量控制流程、检验项目与标准、检测能力与实验室、质量异常与追溯、采购前确认 / FAQ 以及各模块文案。认证体系、检测报告、验厂报告与出口标准在「网站管理 → 合规资料」中统一维护，由工厂页与质量页共用；留空的文案字段回退内置文案；运行「npm run seed:content」可把内置默认文案填入后台留空字段（不覆盖已填写内容）。中英文文案字段分别保存；图片/文件与显示开关等通用字段由中英文页面共用。请使用右上角「语言环境」在 English / 简体中文之间切换后分别填写并点击「保存」。",
    components: {
      elements: {
        beforeDocumentControls: ["@/components/admin/LocaleNotice#LocaleNotice"],
      },
    },
  },
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "首屏与文案",
          fields: [
            {
              name: "hero",
              type: "group",
              label: "首屏内容",
              fields: [
                localizedText("kicker", "顶部小标题"),
                localizedText("title", "主标题"),
                localizedTextarea("lead", "导语"),
                localizedText("heroTitle", "质量概况标题"),
                {
                  name: "heroFacts",
                  type: "array",
                  label: "质量概况条目",
                  labels: { singular: "条目", plural: "条目" },
                  fields: [
                    localizedText("label", "标签", undefined, true),
                    localizedText("value", "内容", undefined, true),
                  ],
                },
                localizedText("statusLabel", "合规提示标签"),
                localizedTextarea("statusValue", "合规提示内容"),
              ],
            },
            {
              name: "modules",
              type: "group",
              label: "各模块文案",
              admin: {
                description: "留空的字段会继续使用前台内置的中英文文案；填写后覆盖前台对应内容。",
              },
              fields: [
                { name: "approach", type: "group", label: "质量方针与原则文案", fields: moduleTextFields() },
                { name: "process", type: "group", label: "质量控制流程文案", fields: moduleTextFields(true) },
                { name: "inspection", type: "group", label: "检验项目与标准文案", fields: moduleTextFields(true) },
                { name: "lab", type: "group", label: "检测能力与实验室文案", fields: moduleTextFields(true) },
                { name: "certifications", type: "group", label: "认证体系文案", fields: moduleTextFields(true) },
                { name: "reports", type: "group", label: "产品检测报告文案", fields: moduleTextFields(true) },
                { name: "exportStandards", type: "group", label: "出口市场合规文案", fields: moduleTextFields(true) },
                { name: "audits", type: "group", label: "验厂与第三方审核文案", fields: moduleTextFields(true) },
                { name: "traceability", type: "group", label: "质量异常与追溯文案", fields: moduleTextFields() },
                {
                  name: "faq",
                  type: "group",
                  label: "采购前确认 / FAQ 文案",
                  fields: [...moduleTextFields(), localizedText("ctaLabel", "底部询盘按钮文字")],
                },
              ],
            },
            statusItemsArray("approachItems", "质量原则 / 确认事项条目"),
          ],
        },
        {
          label: "质量控制流程",
          fields: [
            {
              name: "processSteps",
              type: "array",
              label: "质量控制流程步骤",
              labels: { singular: "步骤", plural: "步骤" },
              admin: {
                initCollapsed: true,
                description:
                  "按来料、首件确认、过程巡检、成品检验、包装出货等阶段维护。检验要点、依据/方法和记录未填写时，前台只展示阶段说明；具体检验标准与记录须经工厂确认后填写。",
              },
              fields: [
                localizedText("step", "序号", "例如：01"),
                localizedText("title", "标题", undefined, true),
                localizedTextarea("body", "阶段说明", undefined, true),
                localizedTextarea("inspectionPoints", "检验要点"),
                localizedTextarea("method", "依据 / 方法 / 器具"),
                localizedText("record", "记录 / 表单"),
              ],
            },
          ],
        },
        {
          label: "检验项目与标准",
          fields: [
            {
              name: "inspectionItems",
              type: "array",
              label: "检验项目与标准",
              labels: { singular: "检验项目", plural: "检验项目" },
              admin: {
                initCollapsed: true,
                description:
                  "维护检验项目、方法或器具、判定标准与记录。未填写的列在前台显示「待补充」；判定标准与检测方法须经工厂核实。",
              },
              fields: [
                localizedText("item", "检验项目", undefined, true),
                localizedText("method", "检验方法 / 器具"),
                localizedText("criteria", "判定标准"),
                localizedText("record", "记录"),
              ],
            },
          ],
        },
        {
          label: "检测能力与实验室",
          fields: [
            {
              name: "labPhotos",
              type: "array",
              label: "实验室 / 检测区域照片",
              labels: { singular: "照片", plural: "照片" },
              admin: {
                initCollapsed: true,
                description:
                  "上传或链接实验室、检测区域的真实照片。没有照片时前台显示空状态与待补充提示，不使用示意图冒充实拍。",
              },
              fields: [
                ...sourceFields({
                  prefix: "image",
                  label: "图片",
                  relationTo: "media",
                  uploadLabel: "上传实验室照片",
                  uploadDescription: "从媒体库选择或上传实验室 / 检测区域实拍照片。",
                  externalDescription: "填写可公开访问的图片直链。",
                }),
                localizedText("title", "图片标题", undefined, true),
                localizedTextarea("description", "图片说明"),
                localizedText("location", "拍摄地点"),
                localizedText("takenAt", "拍摄时间", "例如：2026-12"),
                { name: "visible", type: "checkbox", label: "显示在质量页", defaultValue: true },
              ],
            },
            {
              name: "labEquipment",
              type: "array",
              label: "检测设备清单",
              labels: { singular: "设备", plural: "设备" },
              admin: {
                initCollapsed: true,
                description:
                  "填写真实检测设备名称、品牌、型号、用途与照片。未填写照片时前台显示「待补充」；未核实前请勿编造设备型号。",
              },
              fields: [
                localizedText("name", "设备名称", undefined, true),
                localizedText("brand", "品牌"),
                localizedText("model", "型号"),
                localizedTextarea("purpose", "用途 / 检测项目"),
                ...sourceFields({
                  prefix: "image",
                  label: "设备照片",
                  relationTo: "media",
                  uploadLabel: "上传设备照片",
                  optional: true,
                  uploadDescription: "可选。从媒体库选择检测设备实拍照片。",
                  externalDescription: "可选。填写设备照片外部链接。",
                }),
                { name: "visible", type: "checkbox", label: "显示在质量页", defaultValue: true },
              ],
            },
          ],
        },
        {
          label: "质量异常与追溯",
          fields: [
            statusItemsArray("traceabilityItems", "质量异常与追溯条目"),
          ],
        },
        {
          label: "采购前确认 / FAQ",
          fields: [
            {
              name: "faqs",
              type: "array",
              label: "常见问题",
              labels: { singular: "问题", plural: "问题" },
              admin: {
                initCollapsed: true,
                description: "维护采购前质量确认常见问题与回答，支持中英文分别填写。",
              },
              fields: [
                localizedText("question", "问题", undefined, true),
                localizedTextarea("answer", "回答", undefined, true),
              ],
            },
          ],
        },
      ],
    },
  ],
};
