# Boli Vercel 部署说明

## 架构

- Next.js 15 + Payload CMS 3.75（需要公网可访问的 PostgreSQL，例如 Vercel Marketplace 的 Neon / Prisma Postgres）
- 媒体库和工厂文件使用 Vercel Blob 公共存储，前缀分别为：
  - `media/`（`media` 集合，包含原图及 sharp 生成的 card / wide 尺寸）
  - `media/factory-files/`（`factory-files` 集合）
- 未设置 `BLOB_READ_WRITE_TOKEN` 时自动回退本地文件存储（NAS / 本地开发环境不受影响）
- 原有 `/api/media/file/<filename>` 与 `/api/factory-files/file/<filename>` 地址继续有效，由 Payload 的静态处理器从 Vercel Blob 读取并支持 Range 请求

## 环境变量

Vercel 项目生产环境需要配置：

- `DATABASE_URL`：云端 PostgreSQL 连接串（需要支持 SSL）
- `PAYLOAD_SECRET`：至少 32 字符的随机密钥
- `NEXT_PUBLIC_SERVER_URL`：线上 Vercel 地址（如 `https://<project>.vercel.app`）
- `BLOB_READ_WRITE_TOKEN`：公共 Vercel Blob 存储的读写令牌（`vercel_blob_rw_...`）
- 可选 SMTP 变量（`SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `INQUIRY_TO_EMAIL`）

## 数据库迁移

先将 NAS/本地 PostgreSQL 全量导入云端数据库：

```bash
docker exec boli-postgres-local pg_dump -U postgres -d boli --no-owner --no-privileges \
  | docker run --rm -i postgres:16-alpine psql "$DATABASE_URL" -v ON_ERROR_STOP=1
```

启用 Vercel Blob 插件后，Payload 会为 `media` 和 `factory-files` 增加隐藏的 `prefix` 字段，需要补充数据库列和已有记录的前缀：

```sql
ALTER TABLE media ADD COLUMN IF NOT EXISTS prefix varchar;
UPDATE media SET prefix = 'media' WHERE prefix IS NULL OR prefix = '';

ALTER TABLE factory_files ADD COLUMN IF NOT EXISTS prefix varchar;
UPDATE factory_files SET prefix = 'media/factory-files' WHERE prefix IS NULL OR prefix = '';
```

## 迁移媒体文件到 Vercel Blob

在本地执行（先创建公共 Blob store 并取得 `BLOB_READ_WRITE_TOKEN`）：

```bash
export BLOB_READ_WRITE_TOKEN="vercel_blob_rw_..."
node scripts/upload-media-to-vercel-blob.mjs "D:/nomi/media"
```

脚本会把 `media/` 下的全部文件（包括 `factory-files/` 子目录）上传到 Blob 的同名路径。

## 部署

```bash
vercel link --scope zhufengweis-projects --project boli
vercel env add DATABASE_URL production
vercel env add PAYLOAD_SECRET production
vercel env add NEXT_PUBLIC_SERVER_URL production
vercel env add BLOB_READ_WRITE_TOKEN production
vercel deploy --prod --scope zhufengweis-projects --yes
```

## 注意事项

- Vercel Serverless Function 请求体限制约 4.5MB；超过该大小的图片/视频需要开启插件的 `clientUploads` 或改用其他上传方式。
- 媒体文件通过 Payload 函数转发读取，适合当前体量；如流量增大可改为直接返回 Blob URL。
- 测试数据（TEST 认证/工厂演示数据、测试询盘等）仍会随数据库迁移，公开上线前应清理。
