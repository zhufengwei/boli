import type { GlobalConfig } from "payload";
import { localizedText, localizedTextarea } from "./fields";
import { sourceFields } from "./field-helpers";

export const Compliance: GlobalConfig = {
  slug: "compliance",
  label: "合规资料",
  admin: {
    group: "网站管理",
    description:
      "统一维护工厂页与质量页共用的认证体系证书、产品检测报告、验厂报告与出口标准。这里维护一次，两个页面同步展示；每项可设置缩略图/文件的上传或外部链接，并单独控制是否在两个页面显示。中英文文案字段分别保存；证书编号、日期、文件/图片与显示开关等通用字段由中英文页面共用。请使用右上角「语言环境」在 English / 简体中文之间切换后分别填写并点击「保存」。",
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
                  "维护 ISO 等管理体系认证证书。每项可设置缩略图，并上传证书文件或填写外部链接；工厂页与质量页均提供下载按钮。",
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
                { name: "visible", type: "checkbox", label: "显示在工厂页与质量页", defaultValue: true },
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
                  "维护产品检测报告。每项必须设置缩略图并上传报告文件或填写外部链接；工厂页与质量页均展示缩略图、报告信息和下载按钮。",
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
                { name: "visible", type: "checkbox", label: "显示在工厂页与质量页", defaultValue: true },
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
                  "维护验厂报告（客户验厂、第三方验厂、BSCI/Sedex 等）。每项上传 PDF 或填写外部链接，工厂页与质量页均提供 PDF 下载按钮。",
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
                { name: "visible", type: "checkbox", label: "显示在工厂页与质量页", defaultValue: true },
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
                { name: "visible", type: "checkbox", label: "显示在工厂页与质量页", defaultValue: true },
              ],
            },
          ],
        },
      ],
    },
  ],
};
