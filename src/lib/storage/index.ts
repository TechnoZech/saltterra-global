import "server-only";
import { randomUUID } from "node:crypto";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";
import { cloudinaryStorageProvider } from "@/lib/storage/cloudinary";
import { localStorageProvider } from "@/lib/storage/local";
import type { StorageProvider, UploadKind } from "@/lib/storage/types";
import { detectFileType, sanitizeFileName, uploadRules } from "@/lib/storage/validation";
import type { FileRef } from "@/types";

export function getStorage(): StorageProvider {
  switch (env.storageProvider) {
    case "cloudinary":
      return cloudinaryStorageProvider;
    case "local":
    default:
      if (env.isProduction) {
        logger.warn(
          "STORAGE_PROVIDER is local in production. Uploads will fail or be lost on Vercel — set STORAGE_PROVIDER=cloudinary.",
        );
      }
      return localStorageProvider;
  }
}

export class UploadValidationError extends Error {}

/** Validates and stores an uploaded file, returning metadata to persist in MongoDB. */
export async function storeUpload(file: File, kind: UploadKind): Promise<FileRef> {
  const rules = uploadRules(kind);
  if (file.size === 0) throw new UploadValidationError("The selected file is empty.");
  if (file.size > rules.maxBytes) {
    throw new UploadValidationError(`File is too large. Maximum size is ${Math.round(rules.maxBytes / 1024 / 1024)} MB.`);
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  const detected = detectFileType(buffer);
  if (!detected || !(rules.accept as readonly string[]).includes(detected.kind)) {
    throw new UploadValidationError(`Unsupported file type. Allowed: ${rules.label}.`);
  }

  const now = new Date();
  const key = `${kind}/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.${detected.ext}`;
  const fileName = sanitizeFileName(file.name);
  const stored = await getStorage().upload({ buffer, key, mimeType: detected.mime, fileName });

  return {
    url: stored.url,
    key: stored.key,
    fileName,
    mimeType: detected.mime,
    size: file.size,
    uploadedAt: now.toISOString(),
  };
}

/** Deletes files that are no longer referenced. Failures are logged, never thrown. */
export async function deleteStoredFiles(keys: (string | null | undefined)[]) {
  const storage = getStorage();
  await Promise.all(
    keys.filter((k): k is string => Boolean(k)).map(async (key) => {
      try {
        await storage.delete(key);
      } catch (err) {
        logger.warn("Failed to delete stored file", { key, err });
      }
    }),
  );
}

/** Returns keys present in `before` that are absent from `after`. */
export function removedKeys(before: (FileRef | null | undefined)[], after: (FileRef | null | undefined)[]) {
  const keep = new Set(after.filter(Boolean).map((f) => f!.key));
  return before.filter((f): f is FileRef => Boolean(f) && !keep.has(f!.key)).map((f) => f.key);
}
