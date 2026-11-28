import "server-only";
import path from "node:path";
import fs from "node:fs/promises";
import { put } from "@vercel/blob";
import { db, media } from "@/db";

export const UPLOAD_DIR = path.resolve(process.cwd(), ".data/uploads");
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/x-icon",
  "image/vnd.microsoft.icon",
  "application/pdf",
];

function safeName(name: string) {
  const ext = path.extname(name).toLowerCase().replace(/[^a-z0-9.]/g, "");
  const base = path
    .basename(name, path.extname(name))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return `${Date.now().toString(36)}-${base || "file"}${ext}`;
}

/** Store a file in Vercel Blob (if configured) or on local disk. */
export async function storeFile(file: File): Promise<{ url: string }> {
  if (!ALLOWED_TYPES.includes(file.type)) throw new Error("This file type is not allowed.");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("Files must be 4 MB or smaller.");
  const name = safeName(file.name);
  let url: string;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`uploads/${name}`, file, { access: "public", contentType: file.type });
    url = blob.url;
  } else {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
    url = `/uploads/${name}`;
  }
  await db.insert(media).values({ url, filename: file.name, mimeType: file.type, size: file.size });
  return { url };
}
