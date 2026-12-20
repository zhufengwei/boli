import type { GlobalConfig } from "payload";
import { localizedText, localizedTextarea, imageUpload } from "./fields";

export const Homepage: GlobalConfig = {
  slug: "homepage",
  label: "首页内容",
  admin: {
    group: "网站管理",
    description:
      "维护前台首页（/）的内容：首屏文案与轮播图、企业简介、产品系列区文案、工厂与生产、质量与合规、出口市场与路线图、联系区文案；图片字段留空时保持默认示意图。中英双语文案字段分别保存、互不覆盖；图片/轮播图与显示开关等通用字段由中英文页面共用，保存后两边同步生效。请使用右上角「语言环境」在 English / 简体中文之间切换后分别填写并点击「保存」。",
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
      name: "hero",
      type: "group",
      label: "首屏 Hero",
      fields: [
        localizedText("kicker", "顶部小标题"),
        localizedText("title", "主标题"),
        localizedTextarea("body", "主介绍"),
        localizedText("primaryCta", "主按钮文字", "可使用 {modelCount} 自动显示当前型号总数。"),
        localizedText("secondaryCta", "次按钮文字"),
        localizedText("indexTitle", "目录索引标题"),
        localizedText("visualAlt", "主图替代文字（无障碍）", "同时用于默认矢量示意图与上传图片的替代文字。"),
        localizedText("visualCaption", "主图说明", "例如“示意渲染图 — 非工厂或产品实拍。”"),
        {
          name: "slides",
          type: "array",
          label: "首屏轮播图",
          labels: { singular: "轮播图片", plural: "轮播图片" },
          admin: {
            description:
              "上传一张或多张图片。上传多张时首屏自动轮播并支持手动切换；不上传时回退旧版单图或默认 SVG 示意图。每张图片可单独填写替代文字与说明。",
          },
          fields: [
            {
              name: "image",
              type: "upload",
              relationTo: "media",
              label: "图片",
              required: true,
            },
            localizedText("alt", "图片替代文字（无障碍）", "留空时使用上方「主图替代文字」。"),
            localizedText(
              "caption",
              "图片说明",
              "留空时使用上方「主图说明」。如为示意图请注明非实拍。",
            ),
          ],
        },
        {
          // 旧版单张首屏主图：已由「首屏轮播图」替代，前台在轮播图为空时仍兼容显示。
          // 保留隐藏字段以避免开发环境 schema 推送时删除已有数据库列。
          name: "image",
          type: "upload",
          relationTo: "media",
          label: "旧版首屏单图（已停用）",
          admin: { hidden: true },
        },
        {
          name: "facts",
          type: "array",
          label: "首屏数据条目",
          localized: true,
          labels: { singular: "数据条目", plural: "数据条目" },
          admin: {
            description:
              "可使用占位符 {seriesCount}（当前显示的首页产品系列数）与 {modelCount}（当前目录型号总数），前台会自动替换为最新统计数。",
          },
          fields: [
            { name: "value", type: "text", label: "数值 / 关键词", required: true },
            { name: "label", type: "text", label: "说明", required: true },
          ],
        },
      ],
    },
    {
      name: "profile",
      type: "group",
      label: "企业简介",
      fields: [
        localizedText("kicker", "顶部小标题"),
        localizedText("title", "标题"),
        localizedTextarea("lead", "导语"),
        localizedTextarea("body", "正文"),
        localizedText("factsTitle", "企业信息标题"),
        localizedTextarea("nameNote", "英文名称说明"),
        localizedText("portNote", "港口说明"),
      ],
    },
    {
      name: "catalog",
      type: "group",
      label: "产品系列区",
      admin: {
        description:
          "各系列的名称、描述、图片、排序和显示状态请在「产品中心 → 产品系列」中单独管理；前台只展示后台已启用显示的系列。",
      },
      fields: [
        localizedText("kicker", "顶部小标题"),
        localizedText(
          "title",
          "标题",
          "可使用 {seriesCount}（当前系列数）与 {modelCount}（当前型号总数）自动显示最新统计数。",
        ),
        localizedTextarea("body", "说明"),
        localizedTextarea("note", "底部备注"),
      ],
    },
    {
      // 旧版固定系列字段：现已迁移到独立的「产品系列」集合，前台不再读取。
      // 保留隐藏字段以避免开发环境 schema 推送时删除已有数据库列。
      name: "collectionSc",
      type: "group",
      label: "旧版系列字段（已停用）",
      admin: { hidden: true },
      fields: [
        localizedText("name", "系列名称"),
        localizedTextarea("description", "系列描述"),
        imageUpload("image", "系列图片"),
        localizedText("imageAlt", "图片替代文字（无障碍）"),
      ],
    },
    {
      name: "collectionDc",
      type: "group",
      label: "旧版系列字段（已停用）",
      admin: { hidden: true },
      fields: [
        localizedText("name", "系列名称"),
        localizedTextarea("description", "系列描述"),
        imageUpload("image", "系列图片"),
        localizedText("imageAlt", "图片替代文字（无障碍）"),
      ],
    },
    {
      name: "collectionSt",
      type: "group",
      label: "旧版系列字段（已停用）",
      admin: { hidden: true },
      fields: [
        localizedText("name", "系列名称"),
        localizedTextarea("description", "系列描述"),
        imageUpload("image", "系列图片"),
        localizedText("imageAlt", "图片替代文字（无障碍）"),
      ],
    },
    {
      name: "collectionWk",
      type: "group",
      label: "旧版系列字段（已停用）",
      admin: { hidden: true },
      fields: [
        localizedText("name", "系列名称"),
        localizedTextarea("description", "系列描述"),
        imageUpload("image", "系列图片"),
        localizedText("imageAlt", "图片替代文字（无障碍）"),
      ],
    },
    {
      name: "factory",
      type: "group",
      label: "工厂与生产",
      fields: [
        localizedText("kicker", "顶部小标题"),
        localizedText("title", "标题"),
        localizedTextarea("lead", "导语"),
        localizedText("visualAlt", "产线图替代文字（无障碍）"),
        localizedText("visualCaption", "产线图说明", "如上传的是示意渲染图，请如实标注为非工厂实拍。"),
        imageUpload("image", "工厂 / 产线图片", "上传后替换默认产线示意图。请仅上传经核实的真实工厂图片，或明确标注为示意图。"),
        localizedText("processTitle", "流程标题"),
        localizedText("capacityNote", "产能说明"),
        {
          name: "pillars",
          type: "array",
          label: "工厂要点",
          localized: true,
          labels: { singular: "要点", plural: "要点" },
          fields: [
            { name: "title", type: "text", label: "标题", required: true },
            { name: "body", type: "textarea", label: "正文", required: true },
          ],
        },
        {
          name: "process",
          type: "array",
          label: "OEM/ODM 流程步骤",
          localized: true,
          labels: { singular: "步骤", plural: "步骤" },
          fields: [
            { name: "step", type: "text", label: "序号", required: true },
            { name: "title", type: "text", label: "标题", required: true },
            { name: "body", type: "textarea", label: "正文", required: true },
          ],
        },
        {
          name: "diagramSteps",
          type: "array",
          label: "产线图步骤标签",
          localized: true,
          labels: { singular: "步骤标签", plural: "步骤标签" },
          fields: [{ name: "label", type: "text", label: "标签", required: true }],
        },
      ],
    },
    {
      name: "quality",
      type: "group",
      label: "质量与合规",
      fields: [
        localizedText("kicker", "顶部小标题"),
        localizedText("title", "标题"),
        localizedTextarea("lead", "导语"),
        localizedText("checkpointsTitle", "确认事项标题"),
        localizedText("noticeTitle", "合规提示标题"),
        localizedText("noticeTag", "合规提示标签"),
        localizedTextarea("noticeBody", "合规提示正文"),
        localizedText("note", "合规提示脚注"),
        {
          name: "checkpoints",
          type: "array",
          label: "确认事项",
          localized: true,
          labels: { singular: "确认事项", plural: "确认事项" },
          fields: [
            { name: "title", type: "text", label: "标题", required: true },
            { name: "body", type: "textarea", label: "正文", required: true },
          ],
        },
      ],
    },
    {
      name: "markets",
      type: "group",
      label: "出口市场",
      fields: [
        localizedText("kicker", "顶部小标题"),
        localizedText("title", "标题"),
        localizedTextarea("lead", "导语"),
        localizedText("portLabel", "港口标签"),
        localizedText("routeCaption", "路线图说明"),
        localizedText("routeImageAlt", "路线图替代文字（无障碍）"),
        imageUpload("routeImage", "出口路线图片", "上传后替换默认路线示意图。"),
        {
          name: "regions",
          type: "array",
          label: "出口区域",
          localized: true,
          labels: { singular: "区域", plural: "区域" },
          fields: [
            { name: "name", type: "text", label: "区域名称", required: true },
            { name: "detail", type: "textarea", label: "说明", required: true },
          ],
        },
      ],
    },
    {
      name: "contact",
      type: "group",
      label: "联系区",
      fields: [
        localizedText("kicker", "顶部小标题"),
        localizedText("title", "标题"),
        localizedTextarea("lead", "导语"),
        localizedText("nameNote", "企业名称说明"),
        localizedText("formTitle", "表单标题"),
        localizedText("formNote", "表单说明"),
        localizedText("emailPending", "邮箱未填写时提示"),
        localizedText("phonePending", "电话未填写时提示"),
      ],
    },
  ],
};
