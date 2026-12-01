import "server-only";
import { ApiError, assertSameOrigin, fail } from "@/lib/api";
import { getClientIp, hashIp, rateLimit } from "@/lib/security";

const MIN_FILL_MS = 2500;

/** Shared protections for public form endpoints. Returns a Response when the request must be rejected. */
export function guardPublicSubmission(req: Request, scope: string): Response | { ipHash: string; userAgent: string } {
  assertSameOrigin(req);
  const ip = getClientIp(req);
  const minute = rateLimit(`${scope}:burst:${ip}`, 3, 60_000);
  const window = rateLimit(`${scope}:window:${ip}`, 8, 60 * 60_000);
  if (!minute.ok || !window.ok) {
    const retryAfter = !minute.ok ? minute.retryAfter : !window.ok ? window.retryAfter : 60;
    return fail(429, "Too many submissions. Please wait a few minutes and try again.", undefined, {
      "Retry-After": String(retryAfter),
    });
  }
  return { ipHash: hashIp(ip), userAgent: (req.headers.get("user-agent") ?? "").slice(0, 300) };
}

/** Honeypot + minimum fill-time checks to reject automated submissions. */
export function assertHuman(body: { website?: string; startedAt?: number }) {
  if (body.website && body.website.trim() !== "") throw new ApiError(400, "Your submission could not be processed.");
  if (typeof body.startedAt === "number" && Date.now() - body.startedAt < MIN_FILL_MS) {
    throw new ApiError(400, "Your submission was sent too quickly. Please review the form and try again.");
  }
}

export function isDuplicateKeyError(err: unknown, field?: string) {
  if (!err || typeof err !== "object" || (err as { code?: number }).code !== 11000) return false;
  if (!field) return true;
  const e = err as { keyPattern?: Record<string, unknown>; message?: string };
  return Boolean(e.keyPattern?.[field]) || Boolean(e.message?.includes(field));
}
