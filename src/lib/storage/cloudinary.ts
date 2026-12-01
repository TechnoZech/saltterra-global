import "server-only";
import { createHash } from "node:crypto";
import { env } from "@/lib/env";
import type { StorageProvider, UploadInput, UploadResult } from "@/lib/storage/types";

function sign(params: Record<string, string>, secret: string) {
  const payload = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(payload + secret).digest("hex");
}

function config() {
  const c = env.cloudinary;
  if (!c.cloudName || !c.apiKey || !c.apiSecret) {
    throw new Error("Cloudinary is selected but CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET are missing.");
  }
  return c;
}

/**
 * Production adapter using Cloudinary's signed REST API (no SDK required).
 * Stored keys are prefixed with the resource type, e.g. "image:saltterra/product-image/…".
 */
export const cloudinaryStorageProvider: StorageProvider = {
  name: "cloudinary",
  async upload({ buffer, key, mimeType, fileName }: UploadInput): Promise<UploadResult> {
    const c = config();
    const resourceType = mimeType === "application/pdf" ? "raw" : "image";
    const publicId = `${c.folder}/${key}`.replace(/\.[a-z0-9]+$/i, resourceType === "raw" ? ".pdf" : "");
    const timestamp = String(Math.floor(Date.now() / 1000));
    const params = { public_id: publicId, timestamp, overwrite: "false" };

    const form = new FormData();
    form.append("file", new Blob([new Uint8Array(buffer)], { type: mimeType }), fileName);
    form.append("api_key", c.apiKey);
    form.append("signature", sign(params, c.apiSecret));
    for (const [k, v] of Object.entries(params)) form.append(k, v);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${c.cloudName}/${resourceType}/upload`, {
      method: "POST",
      body: form,
    });
    const json = (await res.json()) as { secure_url?: string; public_id?: string; error?: { message: string } };
    if (!res.ok || !json.secure_url || !json.public_id) {
      throw new Error(`Cloudinary upload failed: ${json.error?.message ?? res.status}`);
    }
    return { url: json.secure_url, key: `${resourceType}:${json.public_id}` };
  },
  async delete(key: string) {
    const c = config();
    const [resourceType, ...rest] = key.split(":");
    const publicId = rest.join(":");
    if (!publicId || (resourceType !== "image" && resourceType !== "raw")) return;
    const timestamp = String(Math.floor(Date.now() / 1000));
    const params = { public_id: publicId, timestamp };
    const form = new FormData();
    form.append("api_key", c.apiKey);
    form.append("signature", sign(params, c.apiSecret));
    for (const [k, v] of Object.entries(params)) form.append(k, v);
    await fetch(`https://api.cloudinary.com/v1_1/${c.cloudName}/${resourceType}/destroy`, { method: "POST", body: form });
  },
};
