import { z } from "zod";

export const PHONE_PATTERN = /^\+?[0-9\s\-().]{6,24}$/;

export function isValidPhone(value: string) {
  const digits = value.replace(/\D/g, "").length;
  return PHONE_PATTERN.test(value) && digits >= 7 && digits <= 15;
}

export const optionalText = (max: number) => z.string().trim().max(max, `Maximum ${max} characters`).optional();

export const emailField = (message = "Enter a valid email address") =>
  z.string().trim().min(1, "Please enter your email address").max(254).pipe(z.email(message));

export function isValidTimeZone(tz: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/** Today's calendar date (YYYY-MM-DD) in the given IANA time zone. */
export function todayInTimeZone(tz: string, now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Current HH:mm in the given IANA time zone. */
export function nowTimeInTimeZone(tz: string, now = new Date()) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now);
}

/** Only allow site-relative file URLs or https URLs (blocks javascript:/data: URLs). */
export const safeUrl = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => v.startsWith("/") || /^https:\/\//i.test(v), "Must be an https:// URL");

export const optionalHttpsUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https:\/\/[^\s]+$/i.test(v), "Must start with https://");

export const fileRefSchema = z.object({
  url: safeUrl,
  key: z.string().trim().min(1).max(500),
  fileName: z.string().trim().max(255).optional(),
  mimeType: z.string().trim().max(100).optional(),
  size: z.number().int().nonnegative().max(100 * 1024 * 1024).optional(),
  alt: z.string().trim().max(200).optional(),
  uploadedAt: z.string().optional(),
});

export const stringList = (maxItems: number, maxLen = 200) =>
  z.array(z.string().trim().min(1).max(maxLen)).max(maxItems);
