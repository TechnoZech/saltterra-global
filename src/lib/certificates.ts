import type { CertificateInput } from "@/lib/validation/admin";

export function normalizeCertificate(input: CertificateInput) {
  return {
    ...input,
    issueDate: input.issueDate ? new Date(input.issueDate) : null,
    expiryDate: input.expiryDate ? new Date(input.expiryDate) : null,
    fileUrl: input.file?.url ?? "",
    fileType: input.file ? (input.file.mimeType === "application/pdf" ? "pdf" : "image") : "",
  };
}

export type ValidityState = "valid" | "expiring" | "expired" | "none";

/** Validity derived from the expiry date; "expiring" means within 60 days. */
export function certificateValidity(expiryDate: string | null | undefined, now = new Date()): ValidityState {
  if (!expiryDate) return "none";
  const expiry = new Date(expiryDate);
  if (Number.isNaN(expiry.getTime())) return "none";
  if (expiry < now) return "expired";
  if (expiry.getTime() - now.getTime() < 60 * 86_400_000) return "expiring";
  return "valid";
}
