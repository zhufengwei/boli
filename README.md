# 鑫亿源玻璃官网（ZHUCHENG XINTYIYUAN GLASS PRODUCTS CO., LTD）

Next.js 15 + React 19 + Payload CMS 3.75 + PostgreSQL 16。前台面向海外客户，默认英文，支持完整中英文切换；后台用于维护产品系列、产品款式、网站内容、媒体文件夹、页面和询盘。

## 当前版本说明（首页改版）

- 首页已重构为完整企业官网结构：Hero、Company Profile、Product Collections、Factory、Quality、Markets、Contact 七个区块。
- 首页产品系列板块完全由后台「产品中心 → 产品分类」管理：产品中心下面有产品分类，前台只展示后台已启用显示的分类，新增、修改、排序或隐藏后立即反映到首页与 `/products`；点击分类可查看和管理该分类下的「该分类下的产品」，新建/编辑产品时直接选择「所属产品分类」确定产品属于哪个分类（在某个分类下新增时自动带入当前分类）；每个产品可配置多个「产品款式」（名称、编号、说明、图片），勾选「已发布」后显示在对应系列板块与 `/products/{slug}` 详情页。旧版目录的 78 个型号详情页（`/products/sc-001` 等）仍保留兼容：
  - Single-Wall Glass Cups：SC-001 ～ SC-030（30 款）
  - Double-Wall Glass Cups：DC-001 ～ DC-013（13 款）
  - Glass Storage Jars：ST-001 ～ ST-018（18 款）
  - Glass Kettles / Pitchers：WK-001 ～ WK-017（17 款）
- 导航：Home / Products / Factory / OEM/ODM / Quality / About Us / Contact；Products 带下拉菜单（全部产品、精选产品、后台已启用的产品分类，链接到 `/products` 及对应分类锚点），Factory、OEM/ODM、Quality、About Us、Contact 均为独立页面；移动端折叠菜单（支持 Esc 关闭、点击后关闭，Products 可展开子菜单）。
- 独立工厂页面 `/factory`：包含工厂介绍、工厂视频、厂房环境、认证体系、检测报告、出口标准、验厂报告、生产设备、生产流程、生产能力、研发能力、仓储包装、工厂合作共 13 个模块。后台「网站管理 → 工厂页面」可维护首屏与各模块中英文文案，以及视频、实拍图片、认证体系证书、检测报告（缩略图 + 下载）、验厂报告 PDF、出口标准、生产设备清单；所有文件字段均支持「上传文件」（视频/PDF 上传至「网站管理 → 工厂文件」，图片/缩略图可上传至媒体库并选择媒体库文件夹）或「外部链接」；检测报告必须设置缩略图与报告文件，前台展示缩略图、报告信息和下载按钮，验厂报告提供 PDF 下载。未填写的资料继续以「待补充 / Pending」占位，不编造；旧地址 `/manufacturing` 重定向到 `/factory`。`/oem-odm` 为独立的定制服务页面，`/about`、`/quality-control`、`/contact` 分别为企业简介、质量控制、联系我们页面。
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
5. 首次初始化首页与网站信息默认内容（产品系列与媒体文件夹均由后台自行维护，种子脚本不再创建默认系列、分类或媒体分类）：`npm run seed:content`（已有内容时默认跳过；设置 `SEED_FORCE=1` 可强制用内置默认值覆盖）。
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
npm test           # Vitest + Testing Library（57 个测试）
npm run build      # Next.js 生产构建（含 78 个型号详情路由，按需动态渲染）
```

## 后台与数据结构

- 后台菜单分组：**产品中心**（产品分类、产品管理）、**网站管理**（站点页面、首页内容、网站信息）、**媒体库**（媒体库）、**客户询盘**（询盘记录）、**系统设置**（管理员）。「产品分类」用于维护产品类别（如冷水壶、储物等，后台内部集合 slug 仍为 `product-series` 以兼容已有数据与前台读取）；「产品管理」用于管理全部产品并支持按产品分类筛选，也可从某个产品分类的编辑页查看和新增该分类下的产品。`Categories`、`MediaCategories`、`ModelImages` 不再显示在菜单中（`Categories` 为旧版产品分类集合，仅在数据库保留旧数据兼容；旧集合保留隐藏以兼容已有数据库表）。
- 全局内容（网站管理）：
  - `网站信息`（`site-settings`）：品牌字标/副标题、SEO 标题与描述、网站 Logo、企业中英文名称、地址、主要港口、主营产品、经营范围、合作方式、销售邮箱/电话/WhatsApp、页脚简介/视觉图说明/合规说明/版权后缀。
  - `首页内容`（`homepage`）：Hero 文案与「首屏轮播图」数组（每张可上传图片并单独填写中英文替代文字与说明；多张时自动轮播 + 上一张/下一张/圆点手动切换，悬停或聚焦暂停，系统开启减少动态效果时停止自动播放；为空时兼容旧版单图或默认 SVG）、企业简介、产品系列区文案、工厂与生产文案及工厂图、质量与合规、出口市场与路线图、联系区文案。工厂图、路线图等图片均为可选上传字段，上传后替换默认 SVG，未上传时保持默认示意图。Hero 数据条目、主按钮文字与产品系列区标题支持占位符 `{seriesCount}`（当前显示的首页产品系列数）与 `{modelCount}`（当前目录型号总数），前台按最新产品系列自动替换；旧版已写入的默认统计文案会自动按占位符处理。
- `产品分类`（`product-series` 集合，产品中心）：产品中心下设的产品分类，是产品中心唯一的归类，也是首页与 `/products` 系列板块的唯一来源。每个分类包含分类代码（唯一）、中英文名称与描述、分类图片、中英文图片替代文字、排序值与启用显示；编辑页下方通过关联列表（Join）展示「该分类下的产品」，可点击编辑或直接在本分类下新增产品（自动带入当前分类）。分类下仍有产品时不允许直接删除分类。
- `产品`（`products`，产品中心 → 产品管理）：产品管理列表显示全部产品，顶部「按产品分类筛选」可按分类筛选全部/单个分类产品；每个产品必须选择「所属产品分类」（新建/编辑产品时可直接选择，确定产品属于哪个分类；从分类页新增时自动带入）；支持「产品款式」数组（一个产品可添加多个款式，每个款式可填写名称、编号、说明并上传图片），前台产品详情页会列出全部款式，产品无主图时回退使用第一个款式图片；同时支持主图、图集、材质/容量/尺寸/重量/定制说明/起订量、设为精选产品、已发布与 `/products/{slug}` 详情页。旧版 `categories` 集合已停用并隐藏保留。
- Slug 自动生成：产品与站点页面的「链接标识（Slug）」留空时，会根据名称/标题自动生成小写短横线 Slug（中文通过 `pinyin-pro` 转拼音，如「冷水壶」→ `leng-shui-hu`）；手动填写时会自动规范化为小写短横线格式。
- 后台支持双语内容（Payload localization：`en` / `zh`）：编辑全局或产品系列时可在顶部「语言环境」切换 English / 简体中文分别维护；前台按当前语言读取对应内容，未填写时回退内置文案。
- `媒体库`（`media`，媒体库）：启用 Payload 原生文件夹（`folders: true`），默认以「按文件夹」视图打开（首次登录自动初始化该偏好，仍可点击「所有媒体库」切回平铺列表）。文件夹视图显示当前层级的文件夹卡片，单击（或键盘 Enter）文件夹即可进入，查看其中的子文件夹和图片，左上角面包屑可返回上级；进入文件夹后可新建文件夹、上传或批量上传图片。未指定文件夹的图片会自动归入「未分类」文件夹。在产品主图/图集/款式图片等上传字段点击「从现有中选择」时，媒体选择抽屉顶部会显示「按分类选择图片」，点击文件夹即只显示该文件夹及其子文件夹中的图片，点击图片名即可选中。原「媒体分类」集合已隐藏停用，旧分类已迁移为文件夹，旧 `media.category` 字段保留兼容。媒体库公开读取，已安装并启用 `sharp` 生成本地图片尺寸；本地文件保存于 `media/`（已 gitignore）。
- 旧版「产品型号图」（`model-images`）功能已停用并从后台菜单与前台静态型号页移除（不再显示型号图片或“待上传”占位）；集合仅以隐藏状态保留以免破坏性删表。
- 后台默认简体中文界面（Payload i18n `zh`，回退语言 `zh`，同时保留英文选项）；集合、字段、状态选项与导航分组均已使用中文标签。后台导航按「产品中心」（产品系列）、「网站管理」（站点页面、首页内容、网站信息）、「媒体库」（媒体库）、「客户询盘」（询盘记录）、「系统设置」（管理员）分组排序；可在「账号 → Payload 设置 → 语言」切换 English。
- `Inquiries` 新增字段：`interest`、`models`、`quantity`、`language`；保留原有 `product` 合并字段兼容旧数据。
- 新增全局字段与本地化表属于 Payload 数据库结构变更：部署到已有数据库时需按项目既有 Payload/PostgreSQL 流程同步 schema（开发环境 `push` 或生成并执行 migration）。
- 首页、网站信息、产品系列与产品已接入 CMS 动态读取（前台布局 `dynamic = "force-dynamic"`，后台保存后刷新前台即可生效）；旧版 78 个静态型号目录与详情页仍保留在 `src/lib/catalog.ts` 中作兼容，产品已要求归属产品系列，未关联产品或旧型号时如实显示“型号代码请在询盘时确认”。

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

- 产品系列名称/描述/图片/产品关联已由后台管理，但旧版 78 个静态型号目录与详情页仍保留在代码中；下一步可将这 78 个型号导入后台产品并移除静态目录。
- 真实工厂照片、产能与设备信息未提供，页面仅展示明确标注的示意图。
- 销售邮箱与电话待确认，联系区如实显示 pending 状态。
- 询盘已写入 Payload 后台，尚未配置邮件通知或反垃圾验证。
- 未进行生产部署、服务器或域名变更（按要求等待批准）。
