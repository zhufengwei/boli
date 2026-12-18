# 诺米收录与独立站公开数据协议 v1.0（NOMI Listing Protocol）

本文档说明独立站侧面向诺米平台（NOMI）的轻量收录方案：独立站在后台获得归属方授权后，输出一份标准化的公开站点数据，供诺米企业名录、企业查询与 AI 搜索索引使用；诺米页面链接回独立站。

## 范围与边界

- **独立站侧**只负责：诺米收录授权记录、标准化公开数据输出（`/nomi-site.json` 与 `/.well-known/nomi-site.json`）、页面 `Organization` JSON-LD。
- 不包含向诺米主动推送数据、账号登录、接口密钥、人工审核工作流或数据对接快照。
- 诺米平台向付费用户提供数据服务属于诺米平台与付费用户之间的关系，与独立站无关；独立站不包含计费、会员、结算字段，也不参与收费。
- 只有独立站后台「网站管理 → 诺米收录」同时满足以下条件时，公开接口才输出数据：
  1. 勾选「允许诺米收录本站点」；
  2. 勾选「归属方已确认上述收录授权」；
  3. 填写归属方名称、归属方邮箱、授权时间与授权文案版本。
- 任意条件缺失或不满足时，`/nomi-site.json` 与 `/.well-known/nomi-site.json` 均返回 HTTP 404 与 `{"error":"not_listed"}`，不输出任何企业或产品数据。
- 当前授权记录仅保存后台录入的归属方名称、邮箱、时间与文案版本；系统不验证填写人是否为法定代表人，也不验证是否持有书面授权。因此该记录是站点管理员登记的授权声明，不应对外表述为已完成身份核验或法律授权文件核验。正式接入生产前，应建立归属方身份/授权材料留存与审核流程，并保留撤回记录。
- 关闭「允许诺米收录本站点」会立即停止输出（响应头 `Cache-Control: no-store`），用于撤回授权的场景。
- 公开 feed 的企业站点规范域名只取后台明确填写的 `siteUrl` 或部署环境变量 `NEXT_PUBLIC_SERVER_URL`；不使用请求的 `Host` / `X-Forwarded-Host`，避免伪造请求头污染企业官网链接。两者均缺失时返回 503，先配置规范域名再开放收录。

## 后台配置

位置：后台「网站管理 → 诺米收录」（Payload 全局 `nomi-listing`，仅登录管理员可读写，匿名 REST 不可读取）。

| 字段 | 说明 | 默认值 |
| --- | --- | --- |
| `enabled` | 允许诺米收录本站点 | 否 |
| `siteUrl` | 站点公开网址，用于生成绝对链接；留空仅使用 `NEXT_PUBLIC_SERVER_URL`；两者均未配置时返回 503 | 空 |
| `includeProducts` | 是否收录已启用显示的产品分类与已发布产品 | 是 |
| `includeContact` | 是否收录「网站信息」已填写的公开销售邮箱、电话、WhatsApp | 否 |
| `consent.accepted` | 归属方已确认收录授权 | 否 |
| `consent.ownerName` | 归属方名称 | 空 |
| `consent.ownerEmail` | 归属方邮箱 | 空 |
| `consent.acceptedAt` | 授权时间，例如 `2026-12-19` 或 ISO 时间 | 空 |
| `consent.version` | 授权文案版本 | `NOMI-LISTING-v1` |

授权文案（填写后台时向归属方说明）：同意诺米平台人工审核后收录并展示本站点公开信息（企业名称、所在地区、主营产品、公开网址、Logo、产品分类与已发布产品摘要），并在诺米平台提供跳转到本站点的链接；同意诺米在收录展示、企业查询与 AI 搜索索引中使用上述公开信息。诺米向其平台付费用户提供的数据服务与独立站无关，独立站不参与收费或结算。

## 公开接口

- `GET /nomi-site.json`
- `GET /.well-known/nomi-site.json`（通过 `next.config.ts` 重写到 `/nomi-site.json`）

响应头：`Content-Type: application/json; charset=utf-8`、`Cache-Control: no-store`、`X-Content-Type-Options: nosniff`、`Access-Control-Allow-Origin: *`；支持 `OPTIONS` 预检。

| 状态 | 响应 | 含义 |
| --- | --- | --- |
| 200 | 站点收录 JSON | 已开启收录且归属方授权记录完整 |
| 404 | `{"error":"not_listed"}` | 未开启、未授权、授权记录不完整或配置未初始化 |
| 503 | `{"error":"listing_unavailable"}` | 已授权但数据库或站点配置暂时不可用 |

### 数据内容与隐私边界

- 只输出公开站点已有内容：来自「网站信息」的企业名称、简介、地址、主营产品、经营范围、合作方式、港口、Logo；来自「产品分类」的已启用分类（中英文名称与描述、分类图）；来自「产品管理」的已发布且属于已启用分类的产品（名称、摘要、所属分类、链接、主图）。
- 隐藏分类及其下产品、草稿产品、未发布产品、未关联分类的产品不会输出。
- 联系方式默认不输出；仅在 `includeContact` 开启时输出「网站信息」中已填写的销售邮箱、电话、WhatsApp，未填写字段不输出。
- 不输出询盘记录、后台用户、归属方名称/邮箱、媒体库私有文件或任何未公开字段。
- 严格遵循站点内容真实性原则：不补造企业信息、产品、认证或能力数据；站点未填写的内容不会凭空出现在收录数据中。

### Schema v1.0

```json
{
  "schemaVersion": "1.0",
  "kind": "nomi-site-listing",
  "generatedAt": "2026-12-19T00:00:00.000Z",
  "site": {
    "url": "https://www.example.com",
    "nameZh": "诸城市鑫亿源玻璃科技有限公司",
    "nameEn": "ZHUCHENG XINTYIYUAN GLASS PRODUCTS CO., LTD",
    "summary": { "en": "English site description", "zh": "中文网站描述" },
    "address": { "en": "Zhucheng City, Weifang, Shandong, China", "zh": "中国山东省潍坊市诸城市" },
    "coreProducts": { "en": "High-borosilicate glassware", "zh": "高硼硅玻璃器具" },
    "businessScope": { "en": "R&D, production, sales", "zh": "研发、生产、销售" },
    "cooperation": { "en": "OEM/ODM, custom sampling", "zh": "OEM/ODM、来样加工" },
    "port": { "en": "Qingdao Port", "zh": "青岛港" },
    "logoUrl": "https://www.example.com/api/media/file/logo.png",
    "contact": {
      "email": "sales@example.com",
      "phone": "+86 000 0000"
    }
  },
  "pages": {
    "home": "https://www.example.com/",
    "products": "https://www.example.com/products",
    "factory": "https://www.example.com/factory",
    "oemOdm": "https://www.example.com/oem-odm",
    "quality": "https://www.example.com/quality-control",
    "about": "https://www.example.com/about",
    "contact": "https://www.example.com/contact"
  },
  "categories": [
    {
      "id": "10",
      "code": "SC",
      "name": { "en": "Single-Wall Glass Cups", "zh": "单层玻璃杯" },
      "description": { "en": "English description", "zh": "中文描述" },
      "url": "https://www.example.com/products#collection-sc",
      "imageUrl": "https://www.example.com/api/media/file/sc.png"
    }
  ],
  "products": [
    {
      "id": "100",
      "slug": "cup-a",
      "name": { "en": "Cup A" },
      "summary": { "en": "Product summary" },
      "categoryCode": "SC",
      "url": "https://www.example.com/products/cup-a",
      "imageUrl": "https://www.example.com/api/media/file/cup-a.png"
    }
  ],
  "consent": {
    "version": "NOMI-LISTING-v1",
    "acceptedAt": "2026-12-19"
  }
}
```

说明：

- 本地化文本使用 `{ "en": string, "zh": string }` 结构；只输出 CMS 中明确录入的语言字段。某一语言缺失时省略该语言键，不将另一语言内容复制为翻译。
- 可选字段（如 `description`、`summary`、`imageUrl`、`contact`、`logoUrl`）在无内容时省略。\n- `logoUrl`、分类 `imageUrl` 与产品 `imageUrl` 仅在对应媒体文件明确勾选「允许公开访问」时输出；未勾选或无法确认公开状态时一律省略 URL，避免 NOMI 收录到访客无法访问的私有媒体。
- `site.contact` 仅在后台开启「收录公开销售联系方式」且站点已填写对应信息时出现。
- `consent` 仅保留版本与授权时间，用于平台记录授权依据；归属方邮箱与名称不对外输出。
- `includeProducts` 关闭时 `categories` 与 `products` 均为空数组。

## 页面结构化数据（Organization JSON-LD）

根布局 `src/app/(frontend)/layout.tsx` 在每个前台页面输出 Schema.org `Organization` JSON-LD，由 `src/lib/structured-data.ts` 的 `buildOrganizationJsonLd()` 生成：

- `name`：英文企业名称；`alternateName`：中文企业名称；
- `url`：站点公开网址（优先 `NEXT_PUBLIC_SERVER_URL`，否则取请求域名）；
- `description`：网站 SEO 描述；
- `logo`：后台上传的网站 Logo（绝对地址，未上传时省略）；
- `address`：企业地址（`PostalAddress`）；
- `contactPoint`：仅在「网站信息」填写了销售邮箱/电话/WhatsApp 时输出；
- `knowsAbout`：主营产品。

JSON-LD 通过 `serializeJsonLd()` 序列化并转义 `<`、`U+2028`、`U+2029`，避免内容截断脚本标签。

## 诺米平台接入方式

1. 独立站在后台「网站管理 → 诺米收录」完成配置与授权记录。
2. 诺米平台定期请求 `https://<独立站域名>/.well-known/nomi-site.json`（或 `/nomi-site.json`），人工审核后进入名录并链接回独立站；可优先使用 `site.url`、`pages` 与 `products[].url` 作为跳转目标。
3. 独立站无需安装额外服务，也不向诺米推送数据；关闭收录开关即可立即撤回公开输出。

## 校验

- 单元测试：`src/lib/__tests__/nomi-listing.test.ts`、`nomi-listing-source.test.ts`、`nomi-listing-route.test.ts`、`structured-data.test.ts`、`site-url.test.ts`。
- 运行中站点检查：`npm run check:nomi-listing -- http://localhost:3200`（脚本 `scripts/check-nomi-listing.mjs`），验证公开接口状态/结构以及首页 `Organization` JSON-LD。
