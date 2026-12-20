import type { GlobalConfig } from "payload";
import { localizedText, localizedTextarea } from "./fields";
import { moduleTextFields, statusItemsArray } from "./field-helpers";

export const AboutPage: GlobalConfig = {
  slug: "about-page",
  label: "企业简介",
  admin: {
    group: "网站管理",
    description:
      "维护前台 /about 企业简介页面：首屏、企业概况、核心业务、企业优势、发展历程、企业文化、全球市场、了解更多入口与联系 CTA。资质与合规一栏直接读取「网站管理 → 合规资料」中的认证体系证书，无需在此重复录入；留空的文案字段与未填写的列表会回退内置文案或显示空状态，发展历程与企业文化默认不预置任何内容，须经企业确认后填写；运行「npm run seed:content」可把内置默认文案填入后台留空字段（不覆盖已填写内容）。中英文文案字段分别保存；未区分语言的通用字段（如图片/文件、显示开关等）由中英文页面共用。请使用右上角「语言环境」在 English / 简体中文之间切换后分别填写并点击「保存」。",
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
                localizedText("heroTitle", "企业概况卡片标题"),
                {
                  name: "heroFacts",
                  type: "array",
                  label: "企业概况卡片条目",
                  labels: { singular: "条目", plural: "条目" },
                  admin: {
                    description: "展示在首屏右侧卡片中，例如公司名称、地址、主营产品、经营范围、出口门户。",
                  },
                  fields: [
                    localizedText("label", "标签", undefined, true),
                    localizedText("value", "内容", undefined, true),
                  ],
                },
                localizedText("statusLabel", "名称说明标签"),
                localizedTextarea("statusValue", "名称说明内容"),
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
                { name: "overview", type: "group", label: "企业概况文案", fields: moduleTextFields() },
                { name: "business", type: "group", label: "核心业务文案", fields: moduleTextFields() },
                { name: "strengths", type: "group", label: "企业优势文案", fields: moduleTextFields() },
                { name: "history", type: "group", label: "发展历程文案", fields: moduleTextFields(true) },
                { name: "culture", type: "group", label: "企业文化文案", fields: moduleTextFields(true) },
                {
                  name: "certifications",
                  type: "group",
                  label: "资质与合规文案",
                  fields: [
                    ...moduleTextFields(true),
                    localizedText("download", "下载按钮文字"),
                    localizedText("ctaLabel", "查看质量与合规按钮文字"),
                  ],
                },
                { name: "markets", type: "group", label: "全球市场文案", fields: moduleTextFields() },
                {
                  name: "explore",
                  type: "group",
                  label: "了解更多文案",
                  fields: [...moduleTextFields(), localizedText("ctaLabel", "卡片默认链接文字")],
                },
                {
                  name: "contact",
                  type: "group",
                  label: "联系我们文案",
                  fields: [
                    ...moduleTextFields(),
                    localizedText("ctaLabel", "发送询盘按钮文字"),
                    localizedText("oemCtaLabel", "OEM/ODM 按钮文字"),
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "企业概况",
          fields: [
            {
              name: "overviewParagraphs",
              type: "array",
              label: "企业简介段落",
              labels: { singular: "段落", plural: "段落" },
              admin: {
                initCollapsed: true,
                description:
                  "按段落维护公司简介，仅填写已由企业确认的事实（公司名称、地址、主营产品、经营范围、合作方式、青岛港等），不要编造成立年份、厂房面积、员工人数或产能数字。",
              },
              fields: [localizedTextarea("text", "段落内容", undefined, true)],
            },
            {
              name: "overviewFacts",
              type: "array",
              label: "企业信息条目",
              labels: { singular: "条目", plural: "条目" },
              admin: {
                initCollapsed: true,
                description: "展示在企业概况正文下方的企业信息列表，例如中文名称、英文名称（暂定）、地址、主营产品、经营范围、合作方式。",
              },
              fields: [
                localizedText("label", "标签", undefined, true),
                localizedText("value", "内容", undefined, true),
              ],
            },
            localizedTextarea("nameNote", "企业信息底部说明"),
          ],
        },
        {
          label: "核心业务",
          fields: [
            {
              name: "businessItems",
              type: "array",
              label: "核心业务卡片",
              labels: { singular: "业务", plural: "业务" },
              admin: {
                initCollapsed: true,
                description:
                  "例如高硼硅家用玻璃器具、实验室专用玻璃器具、OEM/ODM 与定制合作。链接为可选项：站内路径以 / 开头（如 /products、/oem-odm），或填写 http(s) 外部链接；同时填写按钮文字与链接后前台才显示按钮。",
              },
              fields: [
                localizedText("title", "标题", undefined, true),
                localizedTextarea("body", "说明", undefined, true),
                localizedText("linkLabel", "按钮文字"),
                {
                  name: "linkHref",
                  type: "text",
                  label: "链接地址",
                  admin: { description: "填写站内路径（以 / 开头）或 http(s) 链接；留空则不显示按钮。" },
                },
              ],
            },
          ],
        },
        {
          label: "企业优势",
          fields: [statusItemsArray("strengthItems", "企业优势条目")],
        },
        {
          label: "发展历程",
          fields: [
            {
              name: "milestones",
              type: "array",
              label: "发展历程节点",
              labels: { singular: "节点", plural: "节点" },
              admin: {
                initCollapsed: true,
                description:
                  "请仅在企业确认后填写成立年份、重要事件等时间线信息；在此之前的默认状态为空，前台显示「待补充」，不会生成任何年份或事件。",
              },
              fields: [
                localizedText("period", "年份 / 阶段", "例如：2020 或 2020–2023；须经企业确认后填写", true),
                localizedText("title", "标题", undefined, true),
                localizedTextarea("body", "说明", undefined, true),
                localizedText("status", "状态标签", "可留空；填写 pending 时前台自动显示当前语言的「待补充」。"),
              ],
            },
          ],
        },
        {
          label: "企业文化",
          fields: [
            {
              name: "cultureItems",
              type: "array",
              label: "企业文化条目",
              labels: { singular: "条目", plural: "条目" },
              admin: {
                initCollapsed: true,
                description:
                  "可维护使命、愿景、价值观等条目。默认不预置任何内容，企业确认前前台显示「待补充」，请勿编造正式使命或价值观表述。",
              },
              fields: [
                localizedText("label", "类别标签", "例如：使命 / 愿景 / 价值观"),
                localizedText("title", "标题", undefined, true),
                localizedTextarea("body", "正文", undefined, true),
              ],
            },
          ],
        },
        {
          label: "全球市场",
          fields: [
            {
              name: "markets",
              type: "array",
              label: "出口市场",
              labels: { singular: "市场", plural: "市场" },
              admin: {
                initCollapsed: true,
                description: "维护出口市场名称与说明，例如欧洲与北美、中东、东南亚。",
              },
              fields: [
                localizedText("name", "市场名称", undefined, true),
                localizedTextarea("detail", "市场说明", undefined, true),
              ],
            },
            localizedTextarea("portNote", "青岛港说明"),
          ],
        },
        {
          label: "联系与入口",
          fields: [
            {
              name: "exploreItems",
              type: "array",
              label: "了解更多入口卡片",
              labels: { singular: "入口", plural: "入口" },
              admin: {
                initCollapsed: true,
                description:
                  "「了解更多」模块的入口卡片：选择跳转的站内页面，并维护中英文标题、说明与可选按钮文字（未填写时使用「了解更多文案」中的默认链接文字）。",
              },
              fields: [
                {
                  name: "pageKey",
                  type: "select",
                  label: "跳转页面",
                  required: true,
                  options: [
                    { label: "Factory 工厂页面", value: "factory" },
                    { label: "OEM / ODM 页面", value: "oemOdm" },
                    { label: "Quality 质量页面", value: "quality" },
                    { label: "Products 产品页面", value: "products" },
                  ],
                },
                localizedText("title", "标题", undefined, true),
                localizedTextarea("body", "说明", undefined, true),
                localizedText("linkLabel", "按钮文字"),
              ],
            },
          ],
        },
      ],
    },
  ],
};
