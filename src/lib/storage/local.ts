import "server-only";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "@/lib/env";
import type { StorageProvider, UploadInput, UploadResult } from "@/lib/storage/types";

const SAFE_KEY = /^[a-z0-9-]+(\/[A-Za-z0-9._-]+)+$/;

function rootDir() {
  // turbopackIgnore: keep local uploads out of the serverless deploy bundle.
  return path.resolve(/*turbopackIgnore: true*/ process.cwd(), env.localUploadDir);
}

/** Resolves a storage key to an absolute path inside the upload root, rejecting traversal attempts. */
export function resolveLocalPath(key: string): string | null {
  if (!SAFE_KEY.test(key) || key.includes("..")) return null;
  const root = rootDir();
  // turbopackIgnore: path is constrained to LOCAL_UPLOAD_DIR via rootDir + SAFE_KEY.
  const full = path.resolve(/*turbopackIgnore: true*/ root, key);
  if (!full.startsWith(root + path.sep)) return null;
  return full;
}

/**
 * Development adapter: stores files on the local disk (LOCAL_UPLOAD_DIR) and serves them via
 * /api/files/[...key]. Not suitable for serverless/ephemeral hosting — use Cloudinary or S3 there.
 */
export const localStorageProvider: StorageProvider = {
  name: "local",
  async upload({ buffer, key }: UploadInput): Promise<UploadResult> {
    const full = resolveLocalPath(key);
    if (!full) throw new Error("Invalid storage key");
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, buffer);
    return { url: `/api/files/${key}`, key };
  },
  async delete(key: string) {
    const full = resolveLocalPath(key);
    if (!full) return;
    try {
      await unlink(full);
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
    }
  },
};

export async function readLocalFile(key: string) {
  const full = resolveLocalPath(key);
  if (!full) return null;
  try {
    return await readFile(full);
  } catch {
    return null;
  }
}
