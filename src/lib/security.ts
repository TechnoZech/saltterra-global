import "server-only";
import { createHash } from "node:crypto";
import { env } from "@/lib/env";

export function getClientIp(req: Request): string {
  if (env.trustProxy) {
    const forwarded = req.headers.get("x-forwarded-for");
    if (forwarded) return forwarded.split(",")[0].trim();
    const real = req.headers.get("x-real-ip");
    if (real) return real.trim();
  }
  return "unknown";
}

/** One-way hash so we can correlate abuse without storing raw IP addresses. */
export function hashIp(ip: string) {
  return createHash("sha256").update(`${ip}:${env.authSecret.slice(0, 16)}`).digest("hex").slice(0, 32);
}

/**
 * CSRF defence for state-changing requests: browsers always send Origin on cross-site
 * POST/PATCH/DELETE, so we require it to match this site's own origin.
 */
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const allowed = new Set<string>([env.siteUrl]);
  if (host) {
    allowed.add(`https://${host}`);
    allowed.add(`http://${host}`);
  }
  if (origin) return allowed.has(origin);
  const referer = req.headers.get("referer");
  if (referer) {
    try {
      return allowed.has(new URL(referer).origin);
    } catch {
      return false;
    }
  }
  // Requests without Origin/Referer are not cross-site browser submissions; browsers also withhold the SameSite=lax session cookie on cross-site POSTs.
  return true;
}

type Bucket = { hits: number[] };
const globalForRate = globalThis as unknown as { __rateBuckets?: Map<string, Bucket> };
const buckets = globalForRate.__rateBuckets ?? new Map<string, Bucket>();
globalForRate.__rateBuckets = buckets;

/**
 * Sliding-window in-memory rate limiter. Suitable for a single Node.js instance;
 * swap for a Redis/Upstash-backed limiter when running multiple instances.
 */
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const bucket = buckets.get(key) ?? { hits: [] };
  bucket.hits = bucket.hits.filter((t) => now - t < windowMs);
  if (bucket.hits.length >= limit) {
    const retryAfter = Math.ceil((windowMs - (now - bucket.hits[0])) / 1000);
    buckets.set(key, bucket);
    return { ok: false as const, retryAfter };
  }
  bucket.hits.push(now);
  buckets.set(key, bucket);
  if (buckets.size > 5000) {
    for (const [k, b] of buckets) if (!b.hits.some((t) => now - t < windowMs)) buckets.delete(k);
  }
  return { ok: true as const, remaining: limit - bucket.hits.length };
}
