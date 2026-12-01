import { assertSameOrigin, fail, handle, ok, parseJson } from "@/lib/api";
import { authenticate, setSessionCookie } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { getClientIp, rateLimit } from "@/lib/security";
import { loginSchema } from "@/lib/validation/admin";

export const POST = handle(async (req) => {
  assertSameOrigin(req);
  const ip = getClientIp(req);
  const limit = rateLimit(`admin-login:${ip}`, 10, 15 * 60_000);
  if (!limit.ok) {
    return fail(429, "Too many login attempts. Please try again later.", undefined, { "Retry-After": String(limit.retryAfter) });
  }

  const { email, password } = await parseJson(req, loginSchema);
  const result = await authenticate(email, password);
  if (!result.ok) {
    logger.warn("Admin login failed", { status: result.status });
    return fail(result.status, result.error);
  }

  await setSessionCookie(result.token);
  logger.info("Admin signed in", { adminId: result.admin.id });
  return ok({ name: result.admin.name, email: result.admin.email });
});
