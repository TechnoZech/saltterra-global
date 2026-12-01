import "server-only";
import { env } from "@/lib/env";
import type { UploadKind } from "@/lib/storage/types";

type DetectedType = { mime: string; ext: string; kind: "image" | "pdf" };

/** Identify file type from its leading bytes, never trusting the client-supplied MIME type. */
export function detectFileType(buf: Buffer): DetectedType | null {
  if (buf.length < 12) return null;
  if (buf.subarray(0, 5).toString("latin1") === "%PDF-") return { mime: "application/pdf", ext: "pdf", kind: "pdf" };
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return { mime: "image/png", ext: "png", kind: "image" };
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { mime: "image/jpeg", ext: "jpg", kind: "image" };
  if (buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP") {
    return { mime: "image/webp", ext: "webp", kind: "image" };
  }
  return null;
}

export function uploadRules(kind: UploadKind) {
  switch (kind) {
    case "spec-sheet":
      return { accept: ["pdf"] as const, maxBytes: env.maxDocumentBytes, label: "PDF" };
    case "certificate":
      return { accept: ["pdf", "image"] as const, maxBytes: env.maxDocumentBytes, label: "PDF, JPG, PNG or WebP" };
    default:
      return { accept: ["image"] as const, maxBytes: env.maxImageBytes, label: "JPG, PNG or WebP" };
  }
}

export function sanitizeFileName(name: string) {
  const cleaned = name.replace(/[^\w.\- ]+/g, "").replace(/\s+/g, " ").trim();
  return (cleaned || "file").slice(0, 120);
}
