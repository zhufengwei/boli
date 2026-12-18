import { buildConfig } from "payload";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { en } from "@payloadcms/translations/languages/en";
import { zh } from "@payloadcms/translations/languages/zh";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";
import { Users } from "./src/collections/Users";
import { Products } from "./src/collections/Products";
import { Categories } from "./src/collections/Categories";
import { ProductSeries } from "./src/collections/ProductSeries";
import { Inquiries } from "./src/collections/Inquiries";
import { Media } from "./src/collections/Media";
import { MediaCategories } from "./src/collections/MediaCategories";
import { ModelImages } from "./src/collections/ModelImages";
import { SitePages } from "./src/collections/SitePages";
import { SiteSettings } from "./src/globals/SiteSettings";
import { Homepage } from "./src/globals/Homepage";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: " · 鑫亿源玻璃" },
    components: {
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
    // 菜单分组顺序与条目顺序按此数组顺序生成：产品管理 → 网站管理 → 媒体素材 → 客户询盘 → 系统设置
    Products,
    ProductSeries,
    Categories,
    ModelImages,
    SitePages,
    Media,
    MediaCategories,
    Inquiries,
    Users,
  ],
  globals: [Homepage, SiteSettings],
  localization: {
    locales: [
      { code: "en", label: "English" },
      { code: "zh", label: "简体中文" },
    ],
    defaultLocale: "en",
    fallback: true,
  },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || "CHANGE-ME-IN-ENV",
  typescript: { outputFile: path.resolve(dirname, "src/payload-types.ts") },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || "" },
  }),
  sharp,
});