import type { GlobalConfig } from "payload";
import { localizedText, localizedTextarea } from "./fields";
import { moduleTextFields, sourceFields, statusItemsArray } from "./field-helpers";

export const FactoryPage: GlobalConfig = {
  slug: "factory-page",
  label: "工厂页面",
  admin: {
    group: "网站管理",
    description:
      "维护前台 /factory「工厂」页面（不是首页）：首屏与各模块文案、工厂视频、实拍图片、生产能力（自定义生产类型、实际产能与订单承接能力）和生产设备。认证体系证书、检测报告、验厂报告与出口标准已统一移至「网站管理 → 合规资料」维护，由工厂页与质量页共用。所有文件字段均支持「上传文件」或「外部链接」两种方式。注意：本页文案字段为中英双语、分别保存；图片/视频/文件与显示开关等通用字段由中英文页面共用，保存后两边同步生效。留空的文案字段前台会回退内置默认文案；运行「npm run seed:content」可把内置默认文案填入后台留空字段（不覆盖已填写内容）。请使用右上角「语言环境」在 English / 简体中文之间切换后分别填写并点击「保存」。",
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
                localizedText("statusLabel", "信息状态标签"),
                localizedTextarea("statusValue", "信息状态说明"),
                localizedText("heroTitle", "工厂概况标题"),
                {
                  name: "heroFacts",
                  type: "array",
                  label: "工厂概况条目",
                  labels: { singular: "条目", plural: "条目" },
                  fields: [localizedText("label", "标签", undefined, true), localizedText("value", "内容", undefined, true)],
                },
              ],
            },
            {
              name: "modules",
              type: "group",
              label: "各模块文案",
              admin: {
                description:
                  "留空的字段会继续使用前台内置的中英文文案；填写后覆盖前台对应内容。",
              },
              fields: [
                {
                  name: "overview",
                  type: "group",
                  label: "工厂介绍",
                  fields: [
                    localizedText("title", "模块标题"),
                    localizedTextarea("lead", "模块导语"),
                    localizedTextarea("body", "正文"),
                    localizedTextarea("note", "底部说明"),
                    {
                      name: "facts",
                      type: "array",
                      label: "企业事实",
                      labels: { singular: "条目", plural: "条目" },
                      fields: [
                        localizedText("label", "标签", undefined, true),
                        localizedText("value", "内容", undefined, true),
                      ],
                    },
                  ],
                },
                {
                  name: "videos",
                  type: "group",
                  label: "工厂视频文案",
                  fields: moduleTextFields(true),
                },
                {
                  name: "environment",
                  type: "group",
                  label: "厂房环境文案",
                  fields: moduleTextFields(),
                },
                {
                  name: "certifications",
                  type: "group",
                  label: "认证体系文案",
                  fields: moduleTextFields(true),
                },
                {
                  name: "reports",
                  type: "group",
                  label: "检测报告文案",
                  fields: moduleTextFields(true),
                },
                {
                  name: "exportStandards",
                  type: "group",
                  label: "出口标准文案",
                  fields: moduleTextFields(true),
                },
                {
                  name: "audits",
                  type: "group",
                  label: "验厂报告文案",
                  fields: moduleTextFields(true),
                },
                {
                  name: "equipment",
                  type: "group",
                  label: "生产设备文案",
                  fields: moduleTextFields(),
                },
                {
                  name: "process",
                  type: "group",
                  label: "生产流程文案",
                  fields: [
                    ...moduleTextFields(),
                    {
                      name: "steps",
                      type: "array",
                      label: "流程步骤",
                      labels: { singular: "步骤", plural: "步骤" },
                      fields: [
                        localizedText("step", "序号", "例如：01"),
                        localizedText("title", "标题", undefined, true),
                        localizedTextarea("body", "正文", undefined, true),
                      ],
                    },
                  ],
                },
                {
                  name: "capacity",
                  type: "group",
                  label: "生产能力文案",
                  fields: [
                    ...moduleTextFields(true),
                    // Legacy fixed capacity items kept hidden to preserve existing database tables.
                    statusItemsArray("items", "能力条目（旧版）", true),
                  ],
                },
                {
                  name: "rnd",
                  type: "group",
                  label: "研发能力文案",
                  fields: [...moduleTextFields(), statusItemsArray("items", "研发条目")],
                },
                {
                  name: "warehouse",
                  type: "group",
                  label: "仓储包装文案",
                  fields: [...moduleTextFields(), statusItemsArray("items", "仓储包装条目")],
                },
                {
                  name: "cooperation",
                  type: "group",
                  label: "工厂合作文案",
                  fields: [
                    localizedText("title", "模块标题"),
                    localizedTextarea("lead", "模块导语"),
                    localizedTextarea("note", "底部说明"),
                    {
                      name: "items",
                      type: "array",
                      label: "合作方式条目",
                      labels: { singular: "条目", plural: "条目" },
                      fields: [
                        localizedText("title", "标题", undefined, true),
                        localizedTextarea("body", "正文", undefined, true),
                      ],
                    },
                    localizedText("oemCta", "OEM/ODM 按钮文字"),
                    localizedText("contactCta", "联系工厂按钮文字"),
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "工厂视频",
          fields: [
            {
              name: "videos",
              type: "array",
              label: "工厂视频",
              labels: { singular: "视频", plural: "视频" },
              admin: {
                initCollapsed: true,
                description:
                  "支持上传视频文件（建议 MP4/WebM、16:9 横屏）或填写外部链接（mp4 直链、YouTube、Vimeo、Bilibili 页面地址）。可上传封面图；标题与说明支持中英文。",
              },
              fields: [
                ...sourceFields({
                  prefix: "file",
                  label: "视频文件",
                  relationTo: "factory-files",
                  uploadLabel: "上传视频",
                  uploadDescription: "上传 MP4/WebM 等视频文件；建议 1–3 分钟。",
                  externalDescription:
                    "填写视频直链（.mp4/.webm）或 YouTube / Vimeo / Bilibili 视频页面链接。",
                }),
                ...sourceFields({
                  prefix: "poster",
                  label: "视频封面",
                  relationTo: "media",
                  uploadLabel: "上传封面图",
                  optional: true,
                  uploadDescription: "可选。从媒体库选择或上传封面图，显示在视频加载前。",
                  externalDescription: "可选。填写封面图片的外链地址。",
                }),
                localizedText("title", "视频标题", undefined, true),
                localizedTextarea("description", "视频说明"),
                localizedText("location", "拍摄地点"),
                localizedText("recordedAt", "拍摄时间", "例如：2026-12"),
                { name: "visible", type: "checkbox", label: "显示在工厂页", defaultValue: true },
              ],
            },
          ],
        },
        {
          label: "工厂图片",
          fields: [
            {
              name: "gallery",
              type: "array",
              label: "工厂实拍图片",
              labels: { singular: "图片", plural: "图片" },
              admin: {
                initCollapsed: true,
                description:
                  "上传或链接厂房外观、车间、设备、仓库等实拍图片。建议从媒体库选择已分类的图片；没有图片时会显示待补充占位。",
              },
              fields: [
                ...sourceFields({
                  prefix: "image",
                  label: "图片",
                  relationTo: "media",
                  uploadLabel: "上传图片",
                  uploadDescription: "从媒体库选择或上传实拍图片。",
                  externalDescription: "填写可公开访问的图片直链。",
                }),
                localizedText("title", "图片标题", undefined, true),
                localizedTextarea("description", "图片说明"),
                localizedText("location", "拍摄地点"),
                localizedText("takenAt", "拍摄时间", "例如：2026-12"),
                { name: "visible", type: "checkbox", label: "显示在工厂页", defaultValue: true },
              ],
            },
          ],
        },
        {
          label: "生产能力",
          fields: [
            {
              name: "productionTypes",
              type: "array",
              label: "生产类型与实际产能 / 订单承接",
              labels: { singular: "生产类型", plural: "生产类型" },
              admin: {
                initCollapsed: true,
                description:
                  "按工厂实际的生产类型（如吹制、压制成型、退火等）自定义添加，与产品中心的产品分类互不关联。每个生产类型分别填写经核实的实际产能和订单承接能力；未提供的数据留空，前台显示「待补充」，不会自动估算或跨类型汇总。",
              },
              fields: [
                localizedText("name", "生产类型名称", "例如：高硼硅玻璃吹制、压制成型；由后台自定义。", true),
                localizedTextarea("description", "类型说明", "简述该生产类型覆盖的工艺或产品范围。"),
                localizedText(
                  "capacityValue",
                  "实际产能数值",
                  "只填写经工厂核实的数值或范围，例如：12,000。未核实时留空。",
                ),
                localizedText("capacityUnit", "产能单位", "例如：件、只、套、吨。中英文可分别填写。"),
                {
                  name: "capacityPeriod",
                  type: "select",
                  label: "产能统计周期",
                  options: [
                    { label: "日产能（/ 日）", value: "day" },
                    { label: "月产能（/ 月）", value: "month" },
                    { label: "年产能（/ 年）", value: "year" },
                    { label: "按订单确认", value: "order" },
                  ],
                },
                localizedTextarea(
                  "capacityBasis",
                  "产能口径说明",
                  "说明该产能数字的计算口径，例如班次、工作时长、良率或设备数量。",
                ),
                {
                  name: "orderTypes",
                  type: "select",
                  hasMany: true,
                  label: "可承接订单类型",
                  options: [
                    { label: "常规批量订单", value: "regular" },
                    { label: "OEM/ODM 定制订单", value: "oemOdm" },
                    { label: "来样加工", value: "sample" },
                    { label: "小批量试产", value: "trial" },
                    { label: "加急补单", value: "rush" },
                  ],
                },
                localizedText("moq", "起订量（MOQ）", "例如：1,000 件 / 型号。"),
                localizedText("batchRange", "常规单批范围", "例如：5,000–20,000 件。"),
                localizedText("maxOrder", "最大单笔承接量", "可选。例如：50,000 件 / 单。"),
                {
                  name: "trialSupport",
                  type: "select",
                  label: "打样 / 小批量试产",
                  options: [
                    { label: "支持", value: "supported" },
                    { label: "不支持", value: "notSupported" },
                    { label: "按项目确认", value: "perProject" },
                  ],
                },
                localizedText("trialRange", "试产数量范围", "例如：50–500 件。"),
                localizedText("trialLeadTime", "打样 / 试产周期", "例如：7–10 个工作日。"),
                localizedTextarea("sampleNote", "打样说明", "例如：是否提供现成样品、来样开模费用与确认方式。"),
                localizedText("leadTime", "常规生产交期", "例如：25–35 天。"),
                localizedTextarea(
                  "leadTimeBasis",
                  "交期起算口径",
                  "说明交期从何时起算，例如：确认定金与产前样品后起算。",
                ),
                localizedTextarea("peakSeasonNote", "旺季 / 排期说明", "可选。例如旺季排期延长提示。"),
                {
                  name: "orderStatus",
                  type: "select",
                  label: "当前接单状态（可选）",
                  options: [
                    { label: "正常接单", value: "open" },
                    { label: "排期较紧", value: "tight" },
                    { label: "暂停接单", value: "paused" },
                    { label: "按项目确认", value: "perProject" },
                  ],
                  admin: { description: "留空则前台不显示当前接单状态。" },
                },
                {
                  name: "statusUpdatedAt",
                  type: "text",
                  label: "状态更新日期",
                  admin: {
                    description: "例如：2026-12-18。填写后前台在接单状态旁显示「更新于」。",
                    condition: (_data, siblingData) => Boolean(siblingData?.orderStatus),
                  },
                },
                localizedTextarea("orderNote", "订单承接说明", "补充说明订单承接范围、条件或注意事项。"),
                { name: "visible", type: "checkbox", label: "显示在工厂页", defaultValue: true },
              ],
            },
          ],
        },
        {
          label: "生产设备",
          fields: [
            {
              name: "equipmentList",
              type: "array",
              label: "生产设备清单",
              labels: { singular: "设备", plural: "设备" },
              admin: {
                initCollapsed: true,
                description:
                  "填写真实设备名称、品牌、型号与设备照片（从媒体库上传或填写外部图片链接）。未填写照片时前台显示「待补充」。",
              },
              fields: [
                localizedText("name", "设备名称", undefined, true),
                localizedText("brand", "品牌"),
                localizedText("model", "型号"),
                ...sourceFields({
                  prefix: "image",
                  label: "设备照片",
                  relationTo: "media",
                  uploadLabel: "上传设备照片",
                  optional: true,
                  uploadDescription: "可选。从媒体库选择设备实拍照片。",
                  externalDescription: "可选。填写设备照片外部链接。",
                }),
                { name: "visible", type: "checkbox", label: "显示在工厂页", defaultValue: true },
              ],
            },
          ],
        },
      ],
    },
    // Legacy storage kept hidden so existing database tables and enums stay intact.
    // These four sections are now maintained in the shared «合规资料» global.
    {
      name: "certifications",
      type: "array",
      label: "认证体系证书（旧版）",
      labels: { singular: "证书", plural: "证书" },
      admin: { hidden: true, initCollapsed: true },
      fields: [
        localizedText("title", "证书名称", undefined, true),
        localizedText("issuer", "发证机构"),
        { name: "certificateNumber", type: "text", label: "证书编号" },
        localizedTextarea("scope", "认证范围"),
        { name: "validUntil", type: "text", label: "有效期至" },
        localizedTextarea("summary", "补充说明"),
        ...sourceFields({
          prefix: "thumbnail",
          label: "缩略图",
          relationTo: "media",
          uploadLabel: "上传缩略图",
          optional: true,
        }),
        ...sourceFields({
          prefix: "file",
          label: "证书文件",
          relationTo: "factory-files",
          uploadLabel: "上传证书文件",
        }),
        { name: "visible", type: "checkbox", label: "显示在工厂页", defaultValue: true },
      ],
    },
    {
      name: "reports",
      type: "array",
      label: "产品检测报告（旧版）",
      labels: { singular: "报告", plural: "报告" },
      admin: { hidden: true, initCollapsed: true },
      fields: [
        localizedText("title", "报告标题", undefined, true),
        localizedText("reportType", "检测标准 / 报告类型"),
        { name: "reportNumber", type: "text", label: "报告编号" },
        localizedText("lab", "检测机构"),
        localizedText("productModel", "适用型号"),
        localizedText("material", "材质 / 样品"),
        { name: "issuedAt", type: "text", label: "报告日期" },
        { name: "validUntil", type: "text", label: "有效期至" },
        localizedTextarea("summary", "报告摘要 / 结论"),
        ...sourceFields({
          prefix: "thumbnail",
          label: "报告缩略图",
          relationTo: "media",
          uploadLabel: "上传缩略图",
        }),
        ...sourceFields({
          prefix: "file",
          label: "报告文件",
          relationTo: "factory-files",
          uploadLabel: "上传报告 PDF",
        }),
        { name: "visible", type: "checkbox", label: "显示在工厂页", defaultValue: true },
      ],
    },
    {
      name: "audits",
      type: "array",
      label: "验厂报告（旧版）",
      labels: { singular: "验厂报告", plural: "验厂报告" },
      admin: { hidden: true, initCollapsed: true },
      fields: [
        localizedText("title", "验厂报告标题", undefined, true),
        localizedText("auditType", "验厂类型"),
        localizedText("auditor", "审核 / 验厂机构"),
        { name: "auditedAt", type: "text", label: "验厂日期" },
        localizedText("result", "验厂结果 / 等级"),
        localizedTextarea("summary", "验厂摘要"),
        ...sourceFields({
          prefix: "file",
          label: "验厂报告 PDF",
          relationTo: "factory-files",
          uploadLabel: "上传验厂 PDF",
        }),
        { name: "visible", type: "checkbox", label: "显示在工厂页", defaultValue: true },
      ],
    },
    {
      name: "exportStandards",
      type: "array",
      label: "出口标准与合规（旧版）",
      labels: { singular: "出口标准", plural: "出口标准" },
      admin: { hidden: true, initCollapsed: true },
      fields: [
        localizedText("market", "出口市场 / 地区"),
        localizedText("standard", "标准 / 要求", undefined, true),
        localizedTextarea("requirement", "说明 / 适用范围"),
        localizedTextarea("documents", "可提供的文件 / 单证"),
        ...sourceFields({
          prefix: "file",
          label: "相关文件",
          relationTo: "factory-files",
          uploadLabel: "上传文件",
          optional: true,
        }),
        { name: "visible", type: "checkbox", label: "显示在工厂页", defaultValue: true },
      ],
    },
  ],
};
