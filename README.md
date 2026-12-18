# 鑫亿源玻璃官网（ZHUCHENG XINTYIYUAN GLASS PRODUCTS CO., LTD）

Next.js 15 + React 19 + Payload CMS 3.75 + PostgreSQL 16。前台面向海外客户，默认英文，支持完整中英文切换；后台用于维护产品、分类、图片、页面和询盘。

## 当前版本说明（首页改版）

- 首页已重构为完整企业官网结构：Hero、Company Profile、Product Collections、Factory、Quality、Markets、Contact 七个区块。
- 首页完整展示四大产品系列与 78 个型号，并生成 78 个型号详情页（`/products/sc-001` 等）：
  - Single-Wall Glass Cups：SC-001 ～ SC-030（30 款）
  - Double-Wall Glass Cups：DC-001 ～ DC-013（13 款）
  - Glass Storage Jars：ST-001 ～ ST-018（18 款）
  - Glass Kettles / Pitchers：WK-001 ～ WK-017（17 款）
- 导航：Home / Products / Factory / Quality / Contact；桌面端锚点定位，移动端折叠菜单（支持 Esc 关闭、点击后关闭）。
- 中英文切换：覆盖全站前台页面、导航、页脚、型号详情与询盘表单，语言偏好保存在浏览器 `localStorage`；默认英文。
- 设计：暖白（#fbfaf7 / #f5f3ed）+ 墨色（#20231f）+ 橄榄绿（#68705a）+ 金色（#b58d58 / #c5a579）的克制编辑式视觉系统，使用自托管字体（Newsreader / Manrope / IBM Plex Mono），无外部图库依赖。
- 默认产品与工厂视觉为 SVG 示意渲染图或示意图，并在页面明确标注“非实拍照片”；首页首屏支持在后台上传一张或多张轮播图（多张自动轮播，可手动切换，支持每张独立中英文替代文字与说明，并适配减少动态效果偏好）、产品系列图（「产品系列」集合中每个系列单独上传）、工厂图、路线图与网站 Logo 均可在后台「网站管理」中上传图片替换，未上传时回退默认 SVG；不使用 Unsplash 库存图。
- 合规表述：明确说明 FDA / LFGB 合规与检测报告需按具体型号核实，不声称全部产品均已认证。
- 不使用 “Storage Tank” 作为储物罐英文名称。
- 询盘表单：提交到 `/api/inquiries` 并写入 Payload `inquiries` 集合；仅当服务端返回 `ok: true` 时才显示“已收到”，服务端/数据库失败时显示“询盘未确认”，不伪造成功。
- 联系方式：销售邮箱、电话 / WhatsApp 尚未由企业确认，页面如实显示“待企业确认”；英文公司名称为暂用名，页面与页脚已标注待确认。
- 产能、设备型号、客户名称、认证等未确认信息均未编造；工厂页与质量页如实说明待确认范围。

## 本地运行

需要 Node.js 22+（本次在 Node 24.16 验证）、Docker（用于 PostgreSQL 与 Payload 后台）。项目使用 ESM（`package.json` 中 `"type": "module"`），这样 Payload CLI（`payload generate:importmap` / `generate:types`）可以直接加载 `payload.config.ts`。

1. 复制环境变量：`cp .env.example .env`，把 `POSTGRES_PASSWORD` 改成强密码，并让 `DATABASE_URL` 中的密码保持一致；设置强随机 `PAYLOAD_SECRET`。
2. 启动本地数据库（宿主机端口映射到 `55432`，避免与本机其他 PostgreSQL 的 `5432` 冲突）：
   ```bash
   docker run -d --name boli-postgres-local \
     -e POSTGRES_DB=boli \
     -e POSTGRES_USER=postgres \
     -e POSTGRES_PASSWORD=<与 .env 中的 POSTGRES_PASSWORD 一致> \
     -p 127.0.0.1:55432:5432 \
     -v boli_postgres_local:/var/lib/postgresql/data \
     postgres:16-alpine
   ```
3. 安装依赖：`npm install`。
4. 修改集合或 Payload 配置后运行 `npm run generate:importmap` 更新 `src/app/(payload)/admin/importMap.js`（仓库已包含最新生成结果）。
5. 首次初始化首页与网站信息默认内容（含四个产品系列与默认媒体分类）：`npm run seed:content`（已有内容时默认跳过；设置 `SEED_FORCE=1` 可强制用内置默认值覆盖）。
6. 启动开发服务：`npm run dev`（本次本地预览使用 `http://localhost:3200`）。
7. 前台：`http://localhost:3200`；后台：`http://localhost:3200/admin`。
8. 首次进入后台按提示在 `/admin/create-first-user` 创建管理员账户；之后从 `/admin/login` 登录。

> 未配置 `DATABASE_URL` / PostgreSQL 时，前台页面仍可浏览，但提交询盘会返回 500，表单会如实提示“询盘未确认”，不会假装提交成功。
>
> 本地后台验证流程：前台联系表单提交后写入 `inquiries` 表，可在 `/admin/collections/inquiries` 查看并把状态改为 In progress / Replied / Closed。注意：公开询盘接口 `POST /api/inquiries` 与 Payload REST 的集合根路径同名，因此 `GET /api/inquiries` 列表请求会返回 405；后台列表页使用服务端查询不受影响，单条记录的读取/更新走 `/api/inquiries/:id`。

## 质量检查

```bash
npm run lint       # ESLint（Next.js core-web-vitals + TypeScript）
npm run typecheck  # tsc --noEmit
npm test           # Vitest + Testing Library（56 个测试）
npm run build      # Next.js 生产构建（含 78 个型号详情路由，按需动态渲染）
```

## 后台与数据结构

- 集合：Users、Products、Categories（产品分类（产品库））、Product Series（首页产品系列）、Media Categories（媒体分类）、Model Images（产品型号图）、Media（媒体库）、Inquiries、Site Pages。
- 全局内容（网站管理）：
  - `网站信息`（`site-settings`）：品牌字标/副标题、SEO 标题与描述、网站 Logo、企业中英文名称、地址、主要港口、主营产品、经营范围、合作方式、销售邮箱/电话/WhatsApp、页脚简介/视觉图说明/合规说明/版权后缀。
  - `首页内容`（`homepage`）：Hero 文案与「首屏轮播图」数组（每张可上传图片并单独填写中英文替代文字与说明；多张时自动轮播 + 上一张/下一张/圆点手动切换，悬停或聚焦暂停，系统开启减少动态效果时停止自动播放；为空时兼容旧版单图或默认 SVG）、企业简介、产品系列区文案、工厂与生产文案及工厂图、质量与合规、出口市场与路线图、联系区文案。工厂图、路线图等图片均为可选上传字段，上传后替换默认 SVG，未上传时保持默认示意图。Hero 数据条目、主按钮文字与产品系列区标题支持占位符 `{seriesCount}`（当前显示的首页产品系列数）与 `{modelCount}`（当前目录型号总数），前台按最新产品系列自动替换；旧版已写入的默认统计文案会自动按占位符处理。
- `首页产品系列`（`product-series`，网站管理）：首页与 `/products` 展示的产品系列单独维护，每个系列包含系列代码（唯一，如 SC）、中英文名称与描述、系列图片、中英文图片替代文字、排序值与启用显示。点击「新增首页产品系列」即可添加新系列，保存后首页索引、首页产品区与 `/products` 自动按排序值展示，首页「产品系列数 / 型号总数」统计与标题数字自动更新；隐藏/停用后前台不再显示且统计数随之更新。
- `产品分类（产品库）`（`categories`，内容管理）：产品库分类，目前用于给「产品」选择分类，不直接显示在首页。
- `产品`（`products`，内容管理）：在后台新建产品并勾选「已发布」和「首页推荐」后，首页会在产品系列区下方自动显示“推荐产品”卡片（主图、分类、名称、摘要与详情链接）；产品详情页为 `/products/{slug}`，展示主图、图集、规格字段与询盘按钮。只勾选其中一项或保存为草稿的不会显示在首页。
- Slug 自动生成：产品分类、产品与站点页面的「链接标识（Slug）」留空时，会根据名称/标题自动生成小写短横线 Slug（中文通过 `pinyin-pro` 转拼音，如「冷水壶」→ `leng-shui-hu`）；手动填写时会自动规范化为小写短横线格式。
- 后台支持双语内容（Payload localization：`en` / `zh`）：编辑全局或产品系列时可在顶部「语言环境」切换 English / 简体中文分别维护；前台按当前语言读取对应内容，未填写时回退内置文案。
- `媒体分类`（`media-categories`，内容管理）：用于给媒体库图片分类，包含分类名称（唯一）、分类说明与排序值；种子脚本默认创建「首页首屏、产品系列、工厂与生产、出口市场、品牌与标识、其他」六个分类，可在后台增删改。
- `产品型号图`（`model-images`，内容管理）：为 78 个产品内页型号分别上传对应产品图。每条记录填写型号代码（如 SC-001，需存在于目录）并选择媒体库图片，可填写中英文替代文字与图片说明；保存后对应型号内页黑色展示框下方立即显示，未上传时显示“该型号的产品图片待上传”。如上传示意图需在图片说明中注明非实拍。
- 媒体库（Media）已开放公开读取；已安装并启用 `sharp`，支持图片尺寸生成。本地文件保存于 `media/`（已 gitignore，Docker 中挂载 `media_data` 卷）。每个媒体文件可在侧栏选择「媒体分类」，媒体库列表默认显示分类列，便于按分类查找与管理。
- 后台默认简体中文界面（Payload i18n `zh`，回退语言 `zh`，同时保留英文选项）；集合、字段、状态选项与导航分组均已使用中文标签。可在「账号 → Payload 设置 → 语言」切换 English。
- `Inquiries` 新增字段：`interest`、`models`、`quantity`、`language`；保留原有 `product` 合并字段兼容旧数据。
- 新增全局字段与本地化表属于 Payload 数据库结构变更：部署到已有数据库时需按项目既有 Payload/PostgreSQL 流程同步 schema（开发环境 `push` 或生成并执行 migration）。
- 首页、网站信息与产品系列已接入 CMS 动态读取（前台布局 `dynamic = "force-dynamic"`，后台保存后刷新前台即可生效）；78 个型号目录与详情页仍使用代码内静态数据（`src/lib/catalog.ts`），新增系列在未配置对应型号前，前台如实显示“型号代码请在询盘时确认”，下一阶段可接入 Payload 产品/型号动态查询。

## Docker 部署

配置 `.env`，至少设置：
- `PAYLOAD_SECRET`：至少 32 字符的随机密钥
- `POSTGRES_PASSWORD`：数据库强密码
- `NEXT_PUBLIC_SERVER_URL`：正式网站 URL（如 `https://example.com`）

运行 `docker compose up -d --build`。本次改版未执行任何部署，未修改域名、服务器或生产环境。

## 上线前仍需企业确认 / 提供（详见 `docs/CONTENT_CONFIRMATION.md`）

1. 英文法定名称最终写法（当前暂用 `ZHUCHENG XINTYIYUAN GLASS PRODUCTS CO., LTD`）。
2. 官方销售邮箱、电话 / WhatsApp、可公开的联系人信息。
3. 经授权的真实工厂照片、产线设备名称与数量、产能数据。
4. 78 个型号各自的图片、容量、尺寸、重量、材质等级、定制方式与实际 MOQ。
5. 各型号 FDA / LFGB 等检测报告与合规文件（逐型号核实后再展示）。
6. 邮件通知（SMTP）与反垃圾措施；目前询盘仅写入数据库，未发邮件通知。
7. 上线前完成目标环境的数据库迁移、移动端真机验收、隐私政策 / Cookie 与 SEO 结构化数据。

## 已知限制 / 待办

- 产品系列名称/描述/图片可在后台新增与维护，但 78 个型号目录与详情页仍为静态代码数据；新增系列尚未接入产品型号数据，下一阶段需把产品与型号接入 CMS。
- 真实工厂照片、产能与设备信息未提供，页面仅展示明确标注的示意图。
- 销售邮箱与电话待确认，联系区如实显示 pending 状态。
- 询盘已写入 Payload 后台，尚未配置邮件通知或反垃圾验证。
- 未进行生产部署、服务器或域名变更（按要求等待批准）。
