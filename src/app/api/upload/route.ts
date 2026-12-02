import { z } from "zod";
import { ApiError, handle, ok, parseJson } from "@/lib/api";
import { requireAdminApi } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { rateLimit } from "@/lib/security";
import { deleteStoredFiles, storeUpload, UploadValidationError } from "@/lib/storage";
import { UPLOAD_KINDS, type UploadKind } from "@/lib/storage/types";

/** Admin-only multipart upload. Fields: `file` (File) and `kind` (UploadKind). */
export const POST = handle(async (req) => {
  const session = await requireAdminApi(req);
  if (!rateLimit(`upload:${session.id}`, 60, 10 * 60_000).ok) throw new ApiError(429, "Too many uploads. Please wait a moment.");

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    throw new ApiError(400, "Expected a multipart form upload.");
  }
  const file = form.get("file");
  const kind = String(form.get("kind") ?? "") as UploadKind;
  if (!(file instanceof File)) throw new ApiError(400, "No file was provided.");
  if (!UPLOAD_KINDS.includes(kind)) throw new ApiError(400, "Invalid upload type.");

  try {
    const stored = await storeUpload(file, kind);
    logger.info("File uploaded", { kind, key: stored.key, size: stored.size, adminId: session.id });
    return ok(stored, { status: 201 });
  } catch (err) {
    if (err instanceof UploadValidationError) throw new ApiError(422, err.message);
    const message = err instanceof Error ? err.message : "";
    if (/cloudinary/i.test(message)) {
      logger.error("Cloudinary upload misconfigured or rejected", { err, kind, adminId: session.id });
      throw new ApiError(
        503,
        message.includes("missing")
          ? "File storage is not configured. Set STORAGE_PROVIDER=cloudinary and CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET on Vercel."
          : `Upload provider error: ${message.replace(/^Cloudinary upload failed:\s*/i, "")}`,
      );
    }
    if (/ENOENT|EROFS|EACCES|read-only|local upload/i.test(message)) {
      logger.error("Local storage upload failed on serverless host", { err, kind, adminId: session.id });
      throw new ApiError(
        503,
        "Local file storage cannot be used on Vercel. Set STORAGE_PROVIDER=cloudinary and your Cloudinary credentials.",
      );
    }
    logger.error("Upload failed", { err, kind, adminId: session.id });
    throw err;
  }
});

/** Deletes an uploaded file that was never saved to a record (e.g. a discarded upload). */
export const DELETE = handle(async (req) => {
  const session = await requireAdminApi(req);
  const { key } = await parseJson(req, z.object({ key: z.string().min(1).max(500) }));
  await deleteStoredFiles([key]);
  logger.info("File deleted", { key, adminId: session.id });
  return ok({ deleted: true });
});
