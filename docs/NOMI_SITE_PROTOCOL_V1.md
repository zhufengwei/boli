# NOMI 独立站数据对接协议 v1（站点侧）

本文件描述独立站系统（同一套代码，各站点独立部署）向诺米平台提交数据的站点侧设计。
当前实现为第一阶段：后台披露设置、归属方授权记录、标准快照导出与本地导出脚本；
推送队列、签名发送、证据上传、审核回传在后续阶段实现。

## 1. 角色与边界

- **独立站**：数据源头，由归属方在自家后台维护；只负责「数据供给 + 归属方授权 + 审核状态回显」。
- **诺米平台**：负责人工审核、披露快照库、展示与 API 分发；向诺米平台付费用户提供收费数据服务。
- **收费关系只在诺米与诺米付费用户之间**：独立站系统不包含 VIP 会员、价格、账单、分账或结算功能。
- 独立站不接受诺米直接连接数据库；同步方向为独立站主动向诺米 HTTPS 推送。

## 2. 披露范围与归属方授权

后台「网站管理 → 诺米数据对接」（Payload 全局 `nomi-settings`，仅后台登录用户可读）维护：

- `enabled`：接入开关，关闭时不生成或提交任何快照
- `platformUrl`、`siteId`、`siteDomain`、`schemaVersion`
- `consent`：归属方确认记录（`accepted`、`ownerName`、`ownerEmail`、`acceptedAt`、`version`）
- `disclosure`：按模块的披露级别与联系方式开关

模块：`site`、`catalog`、`capabilities`、`quality`、`compliance`、`about`。

每个模块可选：

| 级别 | 含义 |
| --- | --- |
| `public` | 公开：诺米可向所有访客展示 |
| `nomi` | 提交诺米平台：进入审核，可由诺米平台用户（含付费用户）查看 |
| `private` | 不提交：不进入数据快照 |

`includeContact` 默认关闭；未开启时不提交销售邮箱、电话、WhatsApp。

生成快照的前提：`enabled = true` 且 `consent.accepted = true`。授权文案须明确告知归属方：
数据会提交诺米人工审核，并可能通过诺米平台向平台用户（含付费用户）展示；独立站不参与诺米收费。
扩大披露范围需重新取得归属方确认；撤回授权后诺米应下架对应数据并保留审计记录。

## 3. 数据版本状态

```text
工作数据（当前网站内容）
  → 待审核快照（draft / submitted）
  → 人工审核 + 归属方确认
  → 已批准披露快照（approved snapshot）
  → 诺米对外展示版本
```

- 独立站修改数据后只产生新快照，诺米继续展示上一次已批准版本，直到新版本审核并由归属方确认。
- 归属方撤回授权后，快照中对应模块标记 `private` 或整体停止提交，诺米按约定时限下架。

## 4. 快照结构（`NomiSnapshot`，schemaVersion = `1.0`）

每个语言（`en` / `zh`）分别生成一份全量快照，使用相同 `siteId` 与实体 ID 关联。

```json
{
  "schemaVersion": "1.0",
  "snapshotId": "snap_xxx",
  "siteId": "site_xxx",
  "siteDomain": "www.example.com",
  "locale": "en",
  "generatedAt": "2026-12-19T00:00:00.000Z",
  "mode": "full",
  "disclosure": {
    "site": "public",
    "catalog": "public",
    "capabilities": "nomi",
    "quality": "nomi",
    "compliance": "nomi",
    "about": "public",
    "includeContact": false
  },
  "consent": {
    "version": "NOMI-DISCLOSURE-v1",
    "acceptedAt": "2026-12-19"
  },
  "content": {
    "site": {},
    "catalog": {},
    "capabilities": {},
    "quality": {},
    "compliance": {},
    "about": {}
  }
}
```

`content` 仅包含披露级别不是 `private` 的模块，字段对应站点现有数据：

- `site`：企业中文名、英文名、地址、主营产品、经营范围、合作方式、港口；`includeContact` 开启时才包含 `contact`
- `catalog`：`series`（可见产品系列，含 `docId` 作为稳定引用）与 `products`（已发布产品，含 `id`、`slug`、系列、款式、规格、图片）
- `capabilities`：`productionTypes`（产能、订单承接、接单状态）、`equipment`、`videos`、`gallery`、`process`、`rnd`、`warehouse`、`cooperation`
- `quality`：`processSteps`、`inspectionItems`、`labPhotos`、`labEquipment`、`traceabilityItems`
- `compliance`：`certifications`、`reports`、`audits`、`exportStandards`（共享「合规资料」数据，文件保留 URL/文件名等；审核用原文件通过后续证据上传通道提交）
- `about`：`overviewParagraphs`、`overviewFacts`、`businessItems`、`strengthItems`、`milestones`、`cultureItems`、`markets`、`portNote`

约束：

- 只导出已发布产品与可见产品系列；隐藏系列下的产品不进入快照。
- 未填写的产能、待补充检验项等保持原始缺失/待补充状态，不填充虚构数据。
- 认证、检测报告保留「按具体型号、材质、目的地核实」的口径，不表述为所有产品均已认证。
- `inquiries`、`users`、管理员信息、内部备注永不导出。

实体的稳定引用：

- 产品、产品系列使用 Payload 文档 ID（系列另带 `docId`），`slug` / 系列代码作为辅助匹配。
- 生产类型、设备、证书、报告、款式等数组行使用 Payload 行 `id`；正式推送前需确保这些数组行已生成稳定 `id`。

## 5. 同步协议（第二阶段实现）

### 推送方式

独立站侧维护本地 `nomi_outbox` 队列表，由后台任务 / 定时任务 / 手动触发消费：

- 数据发布、修改、披露范围变化、授权确认、撤回授权时写入 outbox
- 全量快照用于首次接入、手动校准和周期校准
- 增量事件用于单条数据变更（后续版本定义 `delta` 事件格式）

### 请求头（草案）

```text
Authorization: Bearer <site_token>
X-NOMI-Site-Id: site_xxx
X-NOMI-Timestamp: <unix seconds>
X-NOMI-Idempotency-Key: <snapshot_or_event_id>
X-NOMI-Schema-Version: 1.0
X-NOMI-Signature: <Ed25519 or HMAC-SHA256 signature over timestamp + body>
```

具体注册流程、密钥下发、接口路径与签名算法由诺米平台接口规范确定后对接；独立站侧只依赖配置项，不写死平台地址。

### 重试与幂等

- 发送失败按指数退避重试；超过阈值进入失败队列并在后台显示
- 同一 `snapshotId` / 幂等键重复提交时诺米应返回相同结果
- 记录最近成功同步时间、最近批准快照 ID、最近错误信息

### 审核状态回传

独立站后台接收并展示：待提交、审核中、需补充、审核通过待归属方确认、已披露、已驳回、已过期、已撤回。
证书/检测报告到期前由诺米提醒归属方与审核人员；过期后数据降级或下架。

## 6. 证据文件

- 认证证书、检测报告、验厂 PDF 等审核用证据文件在第二阶段通过诺米预签名上传地址提交，并记录文件名、大小与哈希。
- 产品图片/视频优先保留独立站绝对 URL 与元数据；是否镜像到诺米由诺米按需决定。
- 所有文件访问需经权限控制，不公开泄露未披露资料。

## 7. 安全与隐私

- `nomi-settings` 全局仅后台登录用户可读写，不公开暴露
- 签名密钥只存服务端配置，不进入前端
- 不开放独立站数据库给诺米，不接受诺米入站连接
- 导出前强制检查授权与披露范围
- 所有披露范围变更、授权确认、推送与审核结果留存审计记录

## 8. 当前实现范围

已实现（第一阶段）：

- Payload 全局 `nomi-settings`（「网站管理 → 诺米数据对接」）
- 类型 `src/lib/nomi-types.ts`、设置映射 `src/lib/nomi-settings.ts`
- 快照构建 `src/lib/nomi-export.ts`（授权校验、披露过滤、联系方式开关）
- 数据加载 `src/lib/nomi-source.ts`
- 本地导出脚本 `npm run nomi:export`（`payload run src/scripts/export-nomi-snapshot.ts`）
- 单元测试 `src/lib/__tests__/nomi-export.test.ts`

后续阶段：

- 站点注册、域名验证、密钥管理与签名
- `nomi_outbox` 队列、定时推送、增量事件与重试
- 证据文件上传
- 审核状态回传、归属方确认与撤回流程
- 管理后台「数据同步状态」页面与审计日志
