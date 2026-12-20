import type { GlobalBeforeChangeHook, GlobalConfig } from "payload";
import { NOMI_LISTING_CONSENT_VERSION } from "@/lib/nomi-listing";

export const resetConsentWhenListingScopeChanges: GlobalBeforeChangeHook = ({
  data,
  originalDoc,
  req,
}) => {
  const nextData = data as Record<string, unknown>;
  const previousData = (originalDoc ?? {}) as Record<string, unknown>;
  const previousConsent =
    typeof previousData.consent === "object" && previousData.consent !== null
      ? (previousData.consent as Record<string, unknown>)
      : {};
  const submittedConsent =
    typeof nextData.consent === "object" && nextData.consent !== null
      ? (nextData.consent as Record<string, unknown>)
      : {};
  const nextConsent = { ...previousConsent, ...submittedConsent };
  const isFreshAcceptance =
    previousConsent.accepted !== true && nextConsent.accepted === true;

  // Never accept a browser-supplied timestamp/version as evidence. A fresh
  // acceptance is timestamped by the server and pinned to the current text.
  if (isFreshAcceptance) {
    const ownerName = typeof nextConsent.ownerName === "string" ? nextConsent.ownerName.trim() : "";
    const ownerEmail = typeof nextConsent.ownerEmail === "string" ? nextConsent.ownerEmail.trim() : "";
    const canAccept = Boolean(req.user && ownerName && ownerEmail);
    return {
      ...nextData,
      consent: {
        ...nextConsent,
        ownerName,
        ownerEmail,
        accepted: canAccept,
        acceptedAt: canAccept ? new Date().toISOString() : "",
        version: NOMI_LISTING_CONSENT_VERSION,
      },
    } as typeof data;
  }
  const changed = (key: string) =>
    nextData[key] !== undefined && nextData[key] !== previousData[key];

  const consentOwnerChanged = ["ownerName", "ownerEmail", "version"].some(
    (key) => nextConsent[key] !== undefined && nextConsent[key] !== previousConsent[key],
  );
  const acceptanceTimeChanged =
    nextConsent.acceptedAt !== undefined &&
    nextConsent.acceptedAt !== previousConsent.acceptedAt;
  // Turning listing off is a withdrawal, not merely a temporary display toggle.
  // Re-enabling must require a fresh explicit owner confirmation.
  const publicScopeChanged =
    ["enabled", "siteUrl", "includeProducts", "includeContact"].some(changed);

  if (previousConsent.accepted === true && nextConsent.accepted === false) {
    return {
      ...nextData,
      consent: {
        ...previousConsent,
        ...nextConsent,
        accepted: false,
        acceptedAt: "",
      },
    } as typeof data;
  }

  if (previousConsent.accepted === true && (consentOwnerChanged || publicScopeChanged)) {
    return {
      ...nextData,
      consent: {
        ...previousConsent,
        ...nextConsent,
        accepted: false,
        acceptedAt: "",
      },
    } as typeof data;
  }

  if (previousConsent.accepted === true && acceptanceTimeChanged) {
    return {
      ...nextData,
      consent: {
        ...previousConsent,
        ...nextConsent,
        accepted: false,
      },
    } as typeof data;
  }

  return nextData as typeof data;
};

export const NomiListing: GlobalConfig = {
  slug: "nomi-listing",
  label: "诺米收录",
  admin: {
    group: "网站管理",
    description:
      "配置诺米平台收录本站点公开信息的授权与范围。本页面仅后台登录用户可读取；未勾选「允许诺米收录本站点」并完整记录归属方授权前，公开接口 /nomi-site.json 与 /.well-known/nomi-site.json 不输出任何数据。诺米对其平台付费用户的数据服务与独立站无关，独立站不参与收费或结算。",
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
  },
  hooks: {
    beforeChange: [resetConsentWhenListingScopeChanges],
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "收录设置",
          fields: [
            {
              name: "enabled",
              type: "checkbox",
              label: "允许诺米收录本站点",
              defaultValue: false,
              admin: {
                description:
                  "开启并完成「归属方授权」后，公开接口才会输出本站公开信息；关闭后两个公开地址立即返回 404。重新开启前必须重新确认授权。",
              },
            },
            {
              name: "siteUrl",
              type: "text",
              label: "站点公开网址",
              admin: {
                description:
                  "例如 https://www.example.com。用于生成收录数据与结构化数据中的绝对链接；留空时仅使用环境变量 NEXT_PUBLIC_SERVER_URL。两者均未配置时接口返回 503，不会使用请求 Host 生成企业链接。",
              },
            },
            {
              name: "includeProducts",
              type: "checkbox",
              label: "收录产品分类与已发布产品",
              defaultValue: true,
              admin: {
                description:
                  "包含已启用显示的产品分类与已发布产品的基础公开信息（中英文分类名称与描述、产品名称、摘要、所属分类、链接与主图）。隐藏分类、草稿与未发布产品不会输出。",
              },
            },
            {
              name: "includeContact",
              type: "checkbox",
              label: "收录公开销售联系方式",
              defaultValue: false,
              admin: {
                description:
                  "默认不输出联系方式。勾选后仅在接口中输出「网站信息」已填写的销售邮箱、电话与 WhatsApp；未填写的字段不输出。",
              },
            },
          ],
        },
        {
          label: "归属方授权",
          fields: [
            {
              name: "consent",
              type: "group",
              label: "归属方收录授权记录",
              admin: {
                description:
                  "请由独立站归属方确认后填写。授权内容：同意诺米平台人工审核后收录并展示本站点公开信息（企业名称、所在地区、主营产品、公开网址、Logo、产品分类与已发布产品摘要），并在诺米平台提供跳转到本站点的链接；同意诺米在收录展示、企业查询与 AI 搜索索引中使用上述公开信息。诺米向其平台付费用户提供的数据服务与独立站无关，独立站不参与收费或结算。需要撤回授权时，关闭「允许诺米收录本站点」即可立即停止输出。",
              },
              fields: [
                {
                  name: "accepted",
                  type: "checkbox",
                  label: "归属方已确认上述收录授权",
                  defaultValue: false,
                  admin: {
                    description:
                      "未勾选，或归属方名称、归属方邮箱、授权时间、授权文案版本未填写时，公开接口不会输出任何数据。",
                  },
                },
                { name: "ownerName", type: "text", label: "归属方名称" },
                { name: "ownerEmail", type: "email", label: "归属方邮箱" },
                {
                  name: "acceptedAt",
                  type: "text",
                  label: "授权时间",
                  admin: {
                    readOnly: true,
                    description: "由服务器在归属方重新确认授权时自动记录，不可手动填写。",
                  },
                },
                {
                  name: "version",
                  type: "text",
                  label: "授权文案版本",
                  defaultValue: NOMI_LISTING_CONSENT_VERSION,
                  admin: {
                    readOnly: true,
                    description: "由服务器固定记录当前授权文案版本。",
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
