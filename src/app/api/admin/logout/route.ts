import { assertSameOrigin, handle, ok } from "@/lib/api";
import { clearSessionCookie } from "@/lib/auth";

export const POST = handle(async (req) => {
  assertSameOrigin(req);
  await clearSessionCookie();
  return ok({ signedOut: true });
});
