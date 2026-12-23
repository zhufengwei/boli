import { buildConfig } from "payload";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { en } from "@payloadcms/translations/languages/en";
import { zh } from "@payloadcms/translations/languages/zh";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import { Users } from "./src/collections/Users";
import { Products } from "./src/collections/Products";
import { Categories } from "./src/collections/Categories";
import { ProductSeries } from "./src/collections/ProductSeries";
import { Inquiries } from "./src/collections/Inquiries";
import { Media } from "./src/collections/Media";
import { MediaCategories } from "./src/collections/MediaCategories";
import { ModelImages } from "./src/collections/ModelImages";
import { SitePages } from "./src/collections/SitePages";
import { FactoryFiles } from "./src/collections/FactoryFiles";
import { SiteSettings } from "./src/globals/SiteSettings";
import { Homepage } from "./src/globals/Homepage";
import { FactoryPage } from "./src/globals/FactoryPage";
import { Compliance } from "./src/globals/Compliance";
import { QualityPage } from "./src/globals/QualityPage";
import { AboutPage } from "./src/globals/AboutPage";
import { NomiListing } from "./src/globals/NomiListing";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);
const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
const dbSslCa = process.env.DATABASE_SSL_CA?.replace(/\\n/g, "\n");
const dbPoolMax = Number.parseInt(process.env.DATABASE_POOL_MAX || "10", 10);

export default buildConfig({
  admin: {
    user: Users.slug,
    // 浏览器扩展（如沉浸式翻译）可能在 hydration 前向根 <html> 注入属性；
    // 仅忽略根 <html> 自身的属性差异，不影响子节点的 hydration 校验。
    suppressHydrationWarning: true,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: " · 鑫亿源玻璃" },
    components: {
      header: [
        "@/components/admin/MediaDefaultFolderView#MediaDefaultFolderView",
        "@/components/admin/MediaFolderSingleClick#MediaFolderSingleClick",
      ],
      views: {
        dashboard: {
          Component: "@/components/admin/Dashboard#AdminDashboard",
        },
      },
    },
  },
  i18n: {
    supportedLanguages: { zh, en },
    fallbackLanguage: "zh",
  },
  collections: [
    // 侧边栏只显示可见集合，分组顺序按此数组顺序生成：产品中心 → 网站管理 → 媒体库 → 客户询盘 → 系统设置。
    // 旧集合（Products/Categories/MediaCategories/ModelImages）保留兼容，不显示在菜单中。
    ProductSeries,
    Products,
    SitePages,
    FactoryFiles,
    Media,
    Inquiries,
    Users,
    Categories,
    MediaCategories,
    ModelImages,
  ],
  globals: [Homepage, SiteSettings, FactoryPage, Compliance, QualityPage, AboutPage, NomiListing],
  folders: {
    browseByFolder: true,
    collectionOverrides: [
      ({ collection }) => ({
        ...collection,
        labels: { singular: "文件夹", plural: "文件夹" },
        admin: {
          ...collection.admin,
          description:
            "媒体库文件夹：进入「媒体库」后以文件夹方式显示，点击文件夹即可查看其中内容；可在媒体库内新建、重命名、移动或删除文件夹。",
        },
      }),
    ],
  },
  localization: {
    locales: [
      { code: "en", label: "English" },
      { code: "zh", label: "简体中文" },
    ],
    defaultLocale: "en",
    fallback: true,
  },
  editor: lexicalEditor(),
  plugins: [
    vercelBlobStorage({
      enabled: Boolean(blobToken),
      collections: {
        media: { prefix: "media" },
        "factory-files": { prefix: "media/factory-files" },
      },
      token: blobToken,
    }),
  ],
  secret: process.env.PAYLOAD_SECRET || "CHANGE-ME-IN-ENV",
  typescript: { outputFile: path.resolve(dirname, "src/payload-types.ts") },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || "",
      max: Number.isFinite(dbPoolMax) && dbPoolMax > 0 ? dbPoolMax : 10,
      ...(dbSslCa ? { ssl: { ca: dbSslCa, rejectUnauthorized: true } } : {}),
    },
  }),
  sharp,
});