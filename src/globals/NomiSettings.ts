import type { GlobalConfig } from "payload";
import { NOMI_SCHEMA_VERSION } from "@/lib/nomi-types";

const disclosureOptions = [
  { label: "公开（诺米可向所有访客展示）", value: "public" },
  { label: "提交诺米平台（含付费用户查看）", value: "nomi" },
  { label: "不提交", value: "private" },
];

export const NomiSettings: GlobalConfig = {
  slug: "nomi-settings",
  label: "诺米数据对接",
  admin: {
    group: "网站管理",
    description:
      "配置独立站向诺米平台提交数据的范围与归属方授权。本页面仅后台登录用户可读取，不对外公开。数据经诺米人工审核并由归属方确认后才会在诺米平台展示；诺米向其平台付费用户收费，独立站不参与收费或结算。",
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "接入与授权",
          fields: [
            {
              name: "enabled",
              type: "checkbox",
              label: "启用诺米数据对接",
              defaultValue: false,
              admin: {
                description:
                  "关闭时不生成或提交任何数据快照；开启后还需归属方确认披露授权。",
              },
            },
            {
              name: "platformUrl",
              type: "text",
              label: "诺米平台地址",
              admin: {
                description:
                  "诺米平台访问地址（例如 https://www.nomi.beer）；具体数据接口地址由诺米平台提供后填写。",
              },
            },
            {
              name: "siteId",
              type: "text",
              label: "站点 ID",
              admin: {
                description:
                  "在诺米平台注册本站点后由诺米分配的站点标识；当前阶段可留空，正式对接时填写。",
              },
            },
            {
              name: "siteDomain",
              type: "text",
              label: "站点域名",
              admin: {
                description: "本站点对外访问域名（例如 www.example.com），用于诺米归属验证。",
              },
            },
            {
              name: "schemaVersion",
              type: "text",
              label: "数据 Schema 版本",
              defaultValue: NOMI_SCHEMA_VERSION,
              admin: {
                readOnly: true,
                description: "当前独立站系统支持的 NOMI 数据协议版本。",
              },
            },
            {
              name: "consent",
              type: "group",
              label: "归属方披露授权",
              admin: {
                description:
                  "独立站归属方确认后填写。数据会提交给诺米进行人工审核，并可能通过诺米平台向平台用户展示，其中包含诺米平台的付费用户；独立站不参与诺米收费。",
              },
              fields: [
                {
                  name: "accepted",
                  type: "checkbox",
                  label: "归属方已确认披露授权",
                  defaultValue: false,
                  admin: {
                    description: "未确认前不会生成或提交数据快照。",
                  },
                },
                { name: "ownerName", type: "text", label: "归属方名称" },
                { name: "ownerEmail", type: "text", label: "归属方邮箱" },
                {
                  name: "acceptedAt",
                  type: "text",
                  label: "授权时间",
                  admin: { description: "例如：2026-12-19 或 ISO 时间" },
                },
                {
                  name: "version",
                  type: "text",
                  label: "授权文案版本",
                  admin: { description: "例如：NOMI-DISCLOSURE-v1" },
                },
              ],
            },
          ],
        },
        {
          label: "披露范围",
          fields: [
            {
              name: "disclosure",
              type: "group",
              label: "模块披露范围",
              admin: {
                description:
                  "按模块控制提交给诺米的内容。「公开」表示可在诺米公开展示；「提交诺米平台」表示提交审核并可供诺米平台用户（含付费用户）查看；「不提交」表示不进入数据快照。未确认授权的字段不会被发送。",
              },
              fields: [
                {
                  name: "site",
                  type: "select",
                  label: "企业基础信息",
                  defaultValue: "public",
                  options: disclosureOptions,
                },
                {
                  name: "catalog",
                  type: "select",
                  label: "产品目录（产品系列、已发布产品与款式）",
                  defaultValue: "public",
                  options: disclosureOptions,
                },
                {
                  name: "capabilities",
                  type: "select",
                  label: "工厂能力（生产类型、产能、订单承接、设备、流程、研发、仓储、合作）",
                  defaultValue: "nomi",
                  options: disclosureOptions,
                },
                {
                  name: "quality",
                  type: "select",
                  label: "质量控制（流程、检验项目、检测设备、追溯）",
                  defaultValue: "nomi",
                  options: disclosureOptions,
                },
                {
                  name: "compliance",
                  type: "select",
                  label: "合规资料（认证、检测报告、验厂报告、出口标准）",
                  defaultValue: "nomi",
                  options: disclosureOptions,
                },
                {
                  name: "about",
                  type: "select",
                  label: "企业简介（概况、业务、优势、历程、文化、市场）",
                  defaultValue: "public",
                  options: disclosureOptions,
                },
                {
                  name: "includeContact",
                  type: "checkbox",
                  label: "向诺米提交销售邮箱 / 电话 / WhatsApp",
                  defaultValue: false,
                  admin: {
                    description:
                      "默认不提交联系方式。如需让诺米平台展示或联系，请先确认归属方同意后再勾选。",
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
