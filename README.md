# 玻璃器皿外贸网站（首版）

Next.js 15 + React 19 + Payload CMS 3 + PostgreSQL 16。前台以英文展示，后台用于维护产品、分类、图片、页面和询盘。

## 当前版本说明

- 已搭建首页、产品目录、产品详情、制造流程、OEM/ODM、质量管理说明、关于我们、联系询盘页面。
- 后台集合：Users、Products、Categories、Media、Inquiries、Site Pages。
- 产品信息突出规格、定制与 MOQ；不展示价格。
- 未录入未经客户确认的公司全称、工厂设备、产能、认证、MOQ 或质量保证承诺。
- 产品图片为演示素材，正式上线前必须替换为客户授权图片。
- 本版产品目录展示数据暂为前端演示数据；下一阶段接入 Payload 动态查询。

## 本地运行

需要 Node.js 22、Docker。

1. 复制环境变量：`cp .env.example .env`，设置强随机 `PAYLOAD_SECRET`。
2. 启动数据库：`docker compose up -d db`。
3. 安装依赖：`npm install`。
4. 启动开发服务：`npm run dev`。
5. 前台：`http://localhost:3000`；后台：`http://localhost:3000/admin`。
6. 首次进入后台按提示创建管理员账户。

## Docker 部署

配置 `.env`，至少设置：
- `PAYLOAD_SECRET`：至少 32 字符的随机密钥
- `POSTGRES_PASSWORD`：数据库强密码
- `NEXT_PUBLIC_SERVER_URL`：正式网站 URL（如 `https://example.com`）

运行 `docker compose up -d --build`。

## 正式上线前必须完成

1. 核实企业法定名称、地址、业务范围及工厂关系。
2. 提供产品图片、名称、型号、材质、容量、尺寸、重量、定制方式和实际 MOQ。
3. 核实 OEM/ODM、生产管理及质量检查服务的真实范围。
4. 配置域名、HTTPS、备份、邮件通知及反垃圾措施。
5. 替换全部演示图片和演示产品；完成手机端、表单、后台权限和部署验收。

## 已知限制 / 待办

- 产品前台暂时使用演示数据，尚未接入 CMS 动态读取。
- 询盘表单会写入 Payload；尚未配置邮件通知。
- 尚未加入多语言切换、SEO 结构化数据、隐私政策和 Cookie 管理。
- 需要在目标 Node 环境执行依赖安装、类型检查和生产构建后才能视为可部署版本。
