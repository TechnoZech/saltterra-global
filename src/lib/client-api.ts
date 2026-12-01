import type { ApiResponse } from "@/types";

export class ClientApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: Record<string, string[]>,
  ) {
    super(message);
  }
}

/** JSON fetch helper for client components. Throws ClientApiError with server-provided messages. */
export async function apiFetch<T>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, headers, ...rest } = init ?? {};
  let res: Response;
  try {
    res = await fetch(url, {
      ...rest,
      headers: { ...(json !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
      body: json !== undefined ? JSON.stringify(json) : rest.body,
      credentials: "same-origin",
    });
  } catch {
    throw new ClientApiError("We couldn't reach the server. Please check your connection and try again.", 0);
  }
  let payload: ApiResponse<T> | null = null;
  try {
    payload = (await res.json()) as ApiResponse<T>;
  } catch {
    // non-JSON response
  }
  if (!res.ok || !payload || !payload.ok) {
    const message = payload && !payload.ok ? payload.error : `Request failed (${res.status}). Please try again.`;
    throw new ClientApiError(message, res.status, payload && !payload.ok ? payload.details : undefined);
  }
  return payload.data;
}

/** RFC 4122 v4 UUID; falls back to getRandomValues where randomUUID is unavailable (non-secure contexts). */
export function newSubmissionToken() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
