import type { Field, GlobalConfig, Validate } from "payload";
import { localizedText, localizedTextarea } from "./fields";

interface SourceFieldOptions {
  prefix: string;
  label: string;
  relationTo: "media" | "factory-files";
  uploadLabel: string;
  defaultSource?: "upload" | "external";
  optional?: boolean;
  uploadDescription?: string;
  externalDescription?: string;
}

/**
 * Pair of options for every file/image field: either upload a file (to Media or
 * Factory files) or point to an external URL. The `*Source` selector controls
 * which input is shown and required.
 */
function sourceFields({
  prefix,
  label,
  relationTo,
  uploadLabel,
  defaultSource = "upload",
  optional = false,
  uploadDescription,
  externalDescription,
}: SourceFieldOptions): Field[] {
  const sourceName = `${prefix}Source`;
  const uploadName = `${prefix}Upload`;
  const externalName = `${prefix}ExternalUrl`;

  const validateUpload: Validate = (value, { siblingData }) => {
    const source = (siblingData?.[sourceName] as string | undefined) ?? defaultSource;
    if (source !== "upload") return true;
    if (optional && !value) return true;
    return value ? true : "请上传文件";
  };

  const validateExternal: Validate = (value, { siblingData }) => {
    const source = (siblingData?.[sourceName] as string | undefined) ?? defaultSource;
    if (source !== "external") return true;
    if (typeof value !== "string" || !value.trim()) {
      return optional ? true : "请填写外部链接";
    }
    try {
      const url = new URL(value.trim());
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        return "请输入 http 或 https 开头的链接";
      }
      return true;
    } catch {
      return "请输入有效的链接地址";
    }
  };

  return [
    {
      name: sourceName,
      type: "select",
      label: `${label}来源`,
      defaultValue: defaultSource,
      options: [
        { label: "上传文件", value: "upload" },
        { label: "外部链接", value: "external" },
      ],
      admin: {
        description: `选择「上传文件」从后台文件库上传，或选择「外部链接」填写公开可访问的 URL。`,
      },
    },
    {
      name: uploadName,
      type: "upload",
      relationTo,
      label: uploadLabel,
      admin: {
        condition: (_data, siblingData) =>
          ((siblingData?.[sourceName] as string | undefined) ?? defaultSource) === "upload",
        ...(uploadDescription ? { description: uploadDescription } : {}),
      },
      validate: validateUpload,
    },
    {
      name: externalName,
      type: "text",
      label: "外部链接",
      admin: {
        condition: (_data, siblingData) => siblingData?.[sourceName] === "external",
        description:
          externalDescription ?? "填写可公开访问的完整链接（以 http:// 或 https:// 开头）。",
      },
      validate: validateExternal,
    },
  ];
}

function moduleTextFields(withEmpty = false): Field[] {
  return [
    localizedText("title", "模块标题"),
    localizedTextarea("lead", "模块导语"),
    ...(withEmpty ? [localizedText("empty", "无内容时提示")] : []),
    localizedTextarea("note", "底部说明"),
  ];
}

function statusItemsArray(name: string, label: string, hidden = false): Field {
  return {
    name,
    type: "array",
    label,
    labels: { singular: "条目", plural: "条目" },
    admin: hidden ? { hidden: true } : { initCollapsed: true },
    fields: [
      localizedText("title", "标题", undefined, true),
      localizedTextarea("body", "正文", undefined, true),
      localizedText("status", "状态标签", "可留空；填写 pending 时前台自动显示当前语言的「待补充」。"),
    ],
  };
}

export const FactoryPage: GlobalConfig = {
  slug: "factory-page",
  label: "工厂页面",
  admin: {
    group: "网站管理",
    description:
      "维护前台 /factory 工厂页面：首屏与各模块文案、工厂视频、实拍图片、认证体系证书、检测报告（含缩略图与下载）、验厂报告 PDF、出口标准、生产能力（自定义生产类型、实际产能与订单承接能力）和生产设备。所有文件字段均支持「上传文件」或「外部链接」两种方式；标题、说明等文案支持中英文分别维护。",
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
          label: "认证体系",
          fields: [
            {
              name: "certifications",
              type: "array",
              label: "认证体系证书",
              labels: { singular: "证书", plural: "证书" },
              admin: {
                initCollapsed: true,
                description:
                  "维护 ISO 等管理体系认证证书。每项可设置缩略图，并上传证书文件或填写外部链接；前台提供下载按钮。",
              },
              fields: [
                localizedText("title", "证书名称", undefined, true),
                localizedText("issuer", "发证机构"),
                { name: "certificateNumber", type: "text", label: "证书编号" },
                localizedTextarea("scope", "认证范围"),
                { name: "validUntil", type: "text", label: "有效期至", admin: { description: "例如：2027-12-31" } },
                localizedTextarea("summary", "补充说明"),
                ...sourceFields({
                  prefix: "thumbnail",
                  label: "缩略图",
                  relationTo: "media",
                  uploadLabel: "上传缩略图",
                  optional: true,
                  uploadDescription: "可选。从媒体库选择证书封面或扫描件缩略图。",
                  externalDescription: "可选。填写缩略图外链。",
                }),
                ...sourceFields({
                  prefix: "file",
                  label: "证书文件",
                  relationTo: "factory-files",
                  uploadLabel: "上传证书文件",
                  uploadDescription: "上传 PDF 或图片格式的证书文件。",
                  externalDescription: "填写证书文件的公开链接。",
                }),
                { name: "visible", type: "checkbox", label: "显示在工厂页", defaultValue: true },
              ],
            },
          ],
        },
        {
          label: "检测报告",
          fields: [
            {
              name: "reports",
              type: "array",
              label: "产品检测报告",
              labels: { singular: "报告", plural: "报告" },
              admin: {
                initCollapsed: true,
                description:
                  "维护产品检测报告。每项必须设置缩略图并上传报告文件或填写外部链接；前台展示缩略图、报告信息和下载按钮。",
              },
              fields: [
                localizedText("title", "报告标题", undefined, true),
                localizedText("reportType", "检测标准 / 报告类型", "例如：FDA、LFGB、REACH、RoHS"),
                { name: "reportNumber", type: "text", label: "报告编号" },
                localizedText("lab", "检测机构"),
                localizedText("productModel", "适用型号"),
                localizedText("material", "材质 / 样品"),
                { name: "issuedAt", type: "text", label: "报告日期", admin: { description: "例如：2026-12-01" } },
                { name: "validUntil", type: "text", label: "有效期至" },
                localizedTextarea("summary", "报告摘要 / 结论"),
                ...sourceFields({
                  prefix: "thumbnail",
                  label: "报告缩略图",
                  relationTo: "media",
                  uploadLabel: "上传缩略图",
                  uploadDescription: "必填。用作报告卡片缩略图（建议 4:3）。",
                  externalDescription: "必填。填写报告缩略图外链地址。",
                }),
                ...sourceFields({
                  prefix: "file",
                  label: "报告文件",
                  relationTo: "factory-files",
                  uploadLabel: "上传报告 PDF",
                  uploadDescription: "上传检测报告 PDF 文件。",
                  externalDescription: "填写检测报告 PDF 的外部链接。",
                }),
                { name: "visible", type: "checkbox", label: "显示在工厂页", defaultValue: true },
              ],
            },
          ],
        },
        {
          label: "验厂报告",
          fields: [
            {
              name: "audits",
              type: "array",
              label: "验厂报告",
              labels: { singular: "验厂报告", plural: "验厂报告" },
              admin: {
                initCollapsed: true,
                description:
                  "维护验厂报告（客户验厂、第三方验厂、BSCI/Sedex 等）。每项上传 PDF 或填写外部链接，前台提供 PDF 下载按钮。",
              },
              fields: [
                localizedText("title", "验厂报告标题", undefined, true),
                localizedText("auditType", "验厂类型"),
                localizedText("auditor", "审核 / 验厂机构"),
                { name: "auditedAt", type: "text", label: "验厂日期", admin: { description: "例如：2026-11" } },
                localizedText("result", "验厂结果 / 等级"),
                localizedTextarea("summary", "验厂摘要"),
                ...sourceFields({
                  prefix: "file",
                  label: "验厂报告 PDF",
                  relationTo: "factory-files",
                  uploadLabel: "上传验厂 PDF",
                  uploadDescription: "上传验厂报告 PDF 文件。",
                  externalDescription: "填写验厂报告 PDF 的外部链接。",
                }),
                { name: "visible", type: "checkbox", label: "显示在工厂页", defaultValue: true },
              ],
            },
          ],
        },
        {
          label: "出口标准",
          fields: [
            {
              name: "exportStandards",
              type: "array",
              label: "出口标准与合规",
              labels: { singular: "出口标准", plural: "出口标准" },
              admin: {
                initCollapsed: true,
                description:
                  "维护出口市场、对应标准/要求、可提供文件；相关文件可上传或填写外部链接。",
              },
              fields: [
                localizedText("market", "出口市场 / 地区"),
                localizedText("standard", "标准 / 要求", undefined, true),
                localizedTextarea("requirement", "说明 / 适用范围"),
                localizedTextarea("documents", "可提供的文件 / 单证", "例如：检测报告、符合性声明、装箱单、原产地证等。"),
                ...sourceFields({
                  prefix: "file",
                  label: "相关文件",
                  relationTo: "factory-files",
                  uploadLabel: "上传文件",
                  optional: true,
                  uploadDescription: "可选。上传与该出口标准相关的文件。",
                  externalDescription: "可选。填写相关文件的外部链接。",
                }),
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
  ],
};
