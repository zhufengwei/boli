# 内容来源与待确认清单（Content confirmation checklist）

本文件记录首页改版中哪些信息来自企业提供的资料，哪些信息仍待确认，以及页面如何避免编造。

## 一、已由企业提供并已上线展示的事实

| 项目 | 内容 | 页面位置 |
| --- | --- | --- |
| 中文名称 | 诸城市鑫亿源玻璃科技有限公司 | Company Profile、Footer、版权 |
| 英文名称（暂用） | ZHUCHENG XINTYIYUAN GLASS PRODUCTS CO., LTD（页面标注为 provisional / 暂定） | Company Profile、Contact、Footer |
| 地址 | 中国山东省潍坊市诸城市 / Zhucheng City, Weifang, Shandong, China | Company Profile、Contact |
| 港口 | 靠近青岛港 / near Qingdao Port；出口可通过青岛港安排 | Hero、Company Profile、Markets、Contact |
| 主营 | 高硼硅家用玻璃器具、实验室专用玻璃器具 | Hero、Company Profile、Footer |
| 业务范围 | 研发、生产、销售 | Company Profile |
| 合作方式 | OEM/ODM、来样加工、小批量试产 | Hero、Company Profile、Factory |
| 产品系列与型号 | Single-Wall Glass Cups SC-001～030（30）；Double-Wall Glass Cups DC-001～013（13）；Glass Storage Jars ST-001～018（18）；Glass Kettles / Pitchers WK-001～017（17）；合计 78 款 | Hero 索引、Product Collections、`/products`、78 个型号详情页 |

## 二、企业明确要求不得编造、页面已如实处理的内容

- **工厂照片**：企业尚未提供经核实的真实照片。默认 Hero 与工厂页使用 SVG 示意渲染/示意图，并明确标注 “Illustrative rendering / Illustrative diagram — not a factory or product photograph”。后台「网站管理 → 首页内容」的「首屏轮播图」可上传一张或多张图片（多张自动轮播），每张图片可单独填写中英文说明；上传非实拍示意图时仍需保留/更新为非实拍标注，上传真实工厂照片需企业授权确认。产品内页主图、款式图片与图集可由「产品中心 → 产品系列 → 该系列下的产品」中的产品图片/产品款式维护，未上传时页面不显示图片占位，不编造产品图片。
- **后台内容维护**：首页文案、企业信息、网站信息与首页图片现已通过 Payload 全局「网站信息」「首页内容」、集合「产品系列」「媒体库」维护；后台菜单按「产品中心」（产品系列）、「网站管理」、「媒体库」、「客户询盘」、「系统设置」分组，产品分类已合并到产品系列，旧「产品型号图」与「媒体分类」功能已停用。前台产品系列只读取后台「产品系列」中已启用显示的记录，不会回退内置默认系列；每个产品在所属产品系列的「该系列下的产品」中管理（必须归属一个产品系列），可配置多个「产品款式」（名称、编号、说明、图片），选择「已发布」后显示在对应系列板块与产品详情页，勾选「首页推荐」还会显示在首页推荐产品区；产品与站点页面的 Slug 留空时自动按名称生成（中文转拼音），手动填写会规范化；首页展示的产品系列数与型号总数会根据启用显示的产品系列自动计算并替换 `{seriesCount}` / `{modelCount}`（旧版 78 个静态型号仍保留兼容）；媒体库使用原生文件夹管理图片，可在「媒体库 → 按文件夹」自由新建、重命名、删除文件夹并移动图片，旧媒体分类已迁移为文件夹。任何后台修改仍应遵循以下真实性与合规要求，不得通过图片或文案暗示未经证实的工厂、产能、设备、客户或认证信息；新增系列在未配置对应型号或产品前，前台如实显示型号代码需询盘确认，不编造型号。
- **产能**：未提供经核实数字。Factory 区块说明“不发布未经核实的产能数字，按项目确认”。
- **设备型号 / 产线数量**：未提供。Factory 区块说明在供应商评估阶段确认。
- **客户名称**：未使用任何客户名称或案例。
- **认证**：未声称任何 ISO 等体系认证；Quality 区块明确说明“不声称所有产品均已获得 FDA 或 LFGB 认证”，检测报告按具体型号、材质与目的地核实。
- **储物罐英文名称**：统一使用 “Glass Storage Jars”，全站不使用 “Storage Tank”。
- **联系邮箱 / 电话**：企业尚未提供。后台「网站信息」中销售邮箱、电话、WhatsApp 留空时，Contact 区块显示 “Pending company confirmation / 待企业确认”，未编造邮箱、电话或 WhatsApp；填写后前台才展示对应联系方式。
- **询盘提交**：调用 `/api/inquiries` 写入 Payload；仅在服务端返回 201 且 `ok: true` 时显示已收到。服务端失败（包括未配置数据库的本地环境）时显示“询盘未确认”，不伪造成功。

## 三、上线前需企业提供的资料

1. 英文公司名称最终拼写确认（当前 `XINTYIYUAN` 为暂用）。
2. 官方销售邮箱、电话 / WhatsApp。
3. 经授权的真实工厂与产品照片（替换或补充现有示意图时需保留示例图标注规范）。
4. 78 个型号的规格：容量、尺寸、重量、材质等级、表面处理、定制方式、包装、实际 MOQ。
5. 各型号的 FDA / LFGB 等检测报告与合规文件（逐型号确认可用性后再展示）。
6. 实验室玻璃器具的型号目录（当前 78 款仅含四大系列的目录型号，实验室玻璃器具仅在主营范围中说明，未编造型号）。
7. 邮件通知（SMTP）与反垃圾方案；当前询盘仅保存到数据库。

## 四、素材与字体来源

- 字体：`@fontsource-variable/newsreader`、`@fontsource-variable/manrope`、`@fontsource/ibm-plex-mono`（SIL Open Font License，随项目自托管，运行时不访问 Google Fonts）。
- 视觉：`src/components/visuals/` 下的全部 SVG 为本项目原创示意图，无外部图库图片或 Unsplash 链接；如通过后台媒体库上传替换图片，需确保拥有使用权并按实际性质标注是否实拍。
- 图标：简单线稿（玻璃杯 / 储物罐 / 水壶等），不构成第三方商标。
