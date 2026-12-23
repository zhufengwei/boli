#!/usr/bin/env node
/**
 * Upload existing local Payload media files to a Vercel Blob store.
 *
 * Usage:
 *   BLOB_READ_WRITE_TOKEN=vercel_blob_rw_... node scripts/upload-media-to-vercel-blob.mjs <media-dir>
 *
 * Files under <media-dir> are uploaded with the "media/" prefix so their blob
 * pathnames match the Payload collection prefixes:
 *   media/<filename>                  -> Media collection
 *   media/factory-files/<filename>    -> FactoryFiles collection
 */
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";

const token = process.env.BLOB_READ_WRITE_TOKEN;
if (!token) {
  console.error("BLOB_READ_WRITE_TOKEN is required");
  process.exit(1);
}

const mediaDir = path.resolve(process.argv[2] || process.env.MEDIA_DIR || "media");

const contentTypes = {
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".mp4": "video/mp4",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webm": "video/webm",
  ".webp": "image/webp",
};

async function* walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* walk(fullPath);
    } else if (entry.isFile()) {
      yield fullPath;
    }
  }
}

let uploaded = 0;
let failed = 0;

for await (const file of walk(mediaDir)) {
  const relativePath = path.relative(mediaDir, file).split(path.sep).join("/");
  const pathname = path.posix.join("media", relativePath);
  const body = await readFile(file);
  const contentType =
    contentTypes[path.extname(file).toLowerCase()] || "application/octet-stream";

  try {
    const result = await put(pathname, body, {
      access: "public",
      addRandomSuffix: false,
      contentType,
      token,
    });
    console.log(`uploaded ${relativePath} -> ${result.pathname}`);
    uploaded += 1;
  } catch (error) {
    failed += 1;
    console.error(`failed ${relativePath}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

console.log(`Done: ${uploaded} uploaded, ${failed} failed`);
if (failed > 0) process.exitCode = 1;
