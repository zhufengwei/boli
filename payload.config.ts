import { buildConfig } from "payload";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { en } from "@payloadcms/translations/languages/en";
import { zh } from "@payloadcms/translations/languages/zh";
import path from "path";
import { fileURLToPath } from "url";
import { Users } from "./src/collections/Users";
import { Products } from "./src/collections/Products";
import { Categories } from "./src/collections/Categories";
import { Inquiries } from "./src/collections/Inquiries";
import { Media } from "./src/collections/Media";
import { SitePages } from "./src/collections/SitePages";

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
  collections: [Users, Products, Categories, Inquiries, Media, SitePages],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || "CHANGE-ME-IN-ENV",
  typescript: { outputFile: path.resolve(dirname, "src/payload-types.ts") },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || "" },
  }),
  sharp: undefined,
});