import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "stg_admin_session";
const ISSUER = "saltterra-global";
const AUDIENCE = "saltterra-admin";

export type SessionPayload = { sub: string; email: string; name: string; sv: number };

function secretKey() {
  const secret = process.env.AUTH_SECRET ?? "";
  if (secret.length < 32) throw new Error("AUTH_SECRET must be set and at least 32 characters long.");
  return new TextEncoder().encode(secret);
}

export function sessionTtlSeconds() {
  const hours = Number(process.env.SESSION_TTL_HOURS);
  return (Number.isFinite(hours) && hours > 0 ? hours : 8) * 3600;
}

export async function signSession(payload: SessionPayload) {
  return new SignJWT({ email: payload.email, name: payload.name, sv: payload.sv })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + sessionTtlSeconds())
    .sign(secretKey());
}

/** Verifies signature and expiry only. Callers that need authorization must also check the database. */
export async function verifySession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      issuer: ISSUER,
      audience: AUDIENCE,
      algorithms: ["HS256"],
    });
    if (!payload.sub || typeof payload.email !== "string" || typeof payload.sv !== "number") return null;
    return { sub: payload.sub, email: payload.email, name: String(payload.name ?? ""), sv: payload.sv };
  } catch {
    return null;
  }
}
