import type { GlobalConfig } from "payload";
import { localizedText, localizedTextarea, imageUpload } from "./fields";

export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: "网站信息",
  admin: {
    group: "网站管理",
    description:
      "维护网站通用信息：品牌字标/副标题、SEO 标题与描述、Logo、企业中英文名称、地址、主要港口、主营产品、经营范围、合作方式、销售联系方式及页脚文案。中英文文案字段分别保存、互不覆盖；Logo、企业中英文名称、销售邮箱、电话、WhatsApp 等未区分语言的通用字段由中英文页面共用，保存后两边同步生效。请使用右上角「语言环境」在 English / 简体中文之间切换后分别填写并点击「保存」。",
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
      name: "brand",
      type: "group",
      label: "品牌与 SEO",
      fields: [
        localizedText("brandWordmark", "品牌名称（字标）", "显示在网站顶部与页脚的品牌名称。"),
        localizedText("brandSubline", "品牌副标题"),
        localizedText("siteTitle", "网站标题（SEO）", "浏览器标签页标题，也是页面默认标题。"),
        localizedTextarea("siteDescription", "网站描述（SEO）", "搜索结果与分享卡片中显示的网站简介。"),
        imageUpload("logo", "网站 Logo", "可选。建议上传透明背景 PNG 或 SVG；不上传时使用默认矢量标识。"),
      ],
    },
    {
      name: "company",
      type: "group",
      label: "企业信息",
      fields: [
        { name: "companyNameZh", type: "text", label: "企业中文名称" },
        { name: "companyNameEn", type: "text", label: "企业英文名称" },
        localizedText(
          "footerCompanyNameEn",
          "页脚显示的英文名称",
          "如英文名称仍为暂用，请保留 provisional / 暂定 标注；留空时使用企业英文名称。",
        ),
        localizedText("companyAddress", "企业地址"),
        localizedText("portName", "最近主要港口"),
        localizedText("portRoute", "港口路线说明", "显示在联系区与市场区港口卡片中的路线说明。"),
        localizedText("coreProducts", "主营产品", "显示在企业简介的“企业信息”面板中。"),
        localizedText("businessScope", "经营范围"),
        localizedText("cooperation", "合作方式"),
        { name: "salesEmail", type: "email", label: "销售邮箱" },
        { name: "phone", type: "text", label: "联系电话" },
        { name: "whatsapp", type: "text", label: "WhatsApp" },
      ],
    },
    {
      name: "footer",
      type: "group",
      label: "页脚信息",
      fields: [
        localizedTextarea("footerTagline", "页脚简介"),
        localizedTextarea("footerVisualNote", "视觉图说明", "页脚中关于产品与工厂视觉图的说明。"),
        localizedTextarea("footerComplianceNote", "合规说明", "页脚中关于 FDA / LFGB 与检测报告的说明。"),
        localizedText("footerRights", "版权后缀", "显示在页脚年份与公司名称之后，例如“版权所有。”。"),
      ],
    },
  ],
};
