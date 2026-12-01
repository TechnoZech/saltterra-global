import "server-only";
import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { logger } from "@/lib/logger";
import { isSameOrigin } from "@/lib/security";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: Record<string, string[]>,
  ) {
    super(message);
  }
}

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ ok: true, data }, init);
}

export function fail(status: number, message: string, details?: Record<string, string[]>, headers?: HeadersInit) {
  return NextResponse.json({ ok: false, error: message, ...(details ? { details } : {}) }, { status, headers });
}

export function zodDetails(error: ZodError) {
  const details: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    (details[key] ??= []).push(issue.message);
  }
  return details;
}

export async function parseJson<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new ApiError(400, "Invalid JSON body.");
  }
  const result = schema.safeParse(body);
  if (!result.success) throw new ApiError(422, "Please check the highlighted fields.", zodDetails(result.error));
  return result.data;
}

export function assertSameOrigin(req: Request) {
  if (!isSameOrigin(req)) throw new ApiError(403, "Cross-site request blocked.");
}

export function isValidObjectId(id: string) {
  return /^[a-f\d]{24}$/i.test(id);
}

type Handler<C> = (req: Request, ctx: C) => Promise<Response>;

/** Wraps a route handler with consistent error handling and safe error messages. */
export function handle<C = unknown>(fn: Handler<C>): Handler<C> {
  return async (req, ctx) => {
    try {
      return await fn(req, ctx);
    } catch (err) {
      if (err instanceof ApiError) return fail(err.status, err.message, err.details);
      if (err instanceof ZodError) return fail(422, "Validation failed.", zodDetails(err));
      if (err && typeof err === "object" && "code" in err && (err as { code: number }).code === 11000) {
        return fail(409, "A record with the same unique value already exists.");
      }
      logger.error("Unhandled API error", { path: new URL(req.url).pathname, method: req.method, err });
      return fail(500, "Something went wrong. Please try again.");
    }
  };
}
