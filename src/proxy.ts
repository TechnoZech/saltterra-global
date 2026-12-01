import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session";

/**
 * Optimistic admin route protection: redirects early based on the signed session cookie.
 * Every admin page and API route performs its own full server-side check as well.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
  const isLogin = pathname === "/admin/login";

  if (isLogin && session) {
    return NextResponse.redirect(new URL("/admin/dashboard", request.url));
  }
  if (!isLogin && !session) {
    const url = new URL("/admin/login", request.url);
    if (pathname !== "/admin" && pathname !== "/admin/dashboard") url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
