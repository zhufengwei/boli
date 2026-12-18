import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^@payload-config$/, replacement: path.resolve(root, "src/test/mocks/payload-config.ts") },
      { find: "@", replacement: path.resolve(root, "src") },
      { find: /^next\/link$/, replacement: path.resolve(root, "src/test/mocks/next-link.tsx") },
      { find: /^next\/navigation$/, replacement: path.resolve(root, "src/test/mocks/next-navigation.ts") },
    ],
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    css: false,
  },
});
