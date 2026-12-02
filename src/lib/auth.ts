import "server-only";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError, assertSameOrigin } from "@/lib/api";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";
import { connectDB } from "@/lib/mongodb";
import { SESSION_COOKIE, sessionTtlSeconds, signSession, verifySession } from "@/lib/session";
import { Admin } from "@/models/Admin";

const BCRYPT_ROUNDS = 12;
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
// Hash compared against when the email does not exist, so response timing does not reveal valid accounts.
let dummyHash: Promise<string> | null = null;
function getDummyHash() {
  dummyHash ??= bcrypt.hash("timing-equaliser-not-a-real-password", BCRYPT_ROUNDS);
  return dummyHash;
}

export type AdminSession = { id: string; email: string; name: string };

export function hashPassword(password: string) {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

/** Creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD when no admin account exists. */
export async function ensureInitialAdmin() {
  await connectDB();
  if ((await Admin.estimatedDocumentCount()) > 0) return;
  const email = env.adminEmail;
  const password = env.adminPassword;
  if (!email || password.length < 12) {
    logger.warn("No admin exists and ADMIN_EMAIL / ADMIN_PASSWORD (min 12 chars) are not configured");
    return;
  }
  try {
    await Admin.create({ email, name: env.adminName, passwordHash: await hashPassword(password) });
    logger.info("Initial admin account created from environment");
  } catch (err) {
    if ((err as { code?: number }).code !== 11000) throw err;
  }
}

export type LoginResult = { ok: true; token: string; admin: AdminSession } | { ok: false; error: string; status: number };

export async function authenticate(emailInput: string, password: string): Promise<LoginResult> {
  try {
    await ensureInitialAdmin();
  } catch (err) {
    logger.error("Admin login could not reach the database", { err });
    return {
      ok: false,
      status: 503,
      error:
        "Cannot reach the database. On MongoDB Atlas, allow network access from anywhere (0.0.0.0/0) for Vercel, and confirm MONGODB_URI is set correctly.",
    };
  }
  const email = emailInput.trim().toLowerCase();
  const admin = await Admin.findOne({ email }).select("+passwordHash");

  if (!admin) {
    await bcrypt.compare(password, await getDummyHash());
    return { ok: false, status: 401, error: "Invalid email or password." };
  }

  if (admin.lockUntil && admin.lockUntil > new Date()) {
    return { ok: false, status: 423, error: `Too many failed attempts. Try again in ${LOCK_MINUTES} minutes.` };
  }

  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) {
    const attempts = (admin.failedLoginAttempts ?? 0) + 1;
    admin.failedLoginAttempts = attempts >= MAX_FAILED_ATTEMPTS ? 0 : attempts;
    if (attempts >= MAX_FAILED_ATTEMPTS) {
      admin.lockUntil = new Date(Date.now() + LOCK_MINUTES * 60_000);
      logger.warn("Admin account temporarily locked after failed logins", { adminId: admin._id.toString() });
    }
    await admin.save();
    return { ok: false, status: 401, error: "Invalid email or password." };
  }

  admin.failedLoginAttempts = 0;
  admin.lockUntil = null;
  admin.lastLoginAt = new Date();
  await admin.save();

  const session: AdminSession = { id: admin._id.toString(), email: admin.email, name: admin.name };
  try {
    const token = await signSession({ sub: session.id, email: session.email, name: session.name, sv: admin.sessionVersion ?? 1 });
    return { ok: true, token, admin: session };
  } catch (err) {
    logger.error("Failed to sign admin session", { err });
    return {
      ok: false,
      status: 500,
      error: "Server auth is misconfigured. Ensure AUTH_SECRET is set on Vercel and is at least 32 characters.",
    };
  }
}

export async function setSessionCookie(token: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: sessionTtlSeconds(),
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", { httpOnly: true, secure: env.isProduction, sameSite: "lax", path: "/", maxAge: 0 });
}

/** Full session check: valid signature, unexpired, admin still exists and session version matches. */
export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const payload = await verifySession(store.get(SESSION_COOKIE)?.value);
  if (!payload) return null;
  try {
    await connectDB();
    const admin = await Admin.findById(payload.sub).select("email name sessionVersion").lean();
    if (!admin || (admin.sessionVersion ?? 1) !== payload.sv) return null;
    return { id: admin._id.toString(), email: admin.email, name: admin.name };
  } catch (err) {
    logger.error("Session lookup failed", { err });
    return null;
  }
}

/** For admin Server Components: redirects to the login page when not authenticated. */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}

/** For admin Route Handlers: enforces authentication and same-origin for mutations. */
export async function requireAdminApi(req: Request): Promise<AdminSession> {
  if (req.method !== "GET" && req.method !== "HEAD") assertSameOrigin(req);
  const session = await getAdminSession();
  if (!session) throw new ApiError(401, "Your session has expired. Please sign in again.");
  return session;
}
