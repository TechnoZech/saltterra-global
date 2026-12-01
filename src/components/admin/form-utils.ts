"use client";

import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { toast } from "sonner";
import { ClientApiError } from "@/lib/client-api";

/** Full page load so all client state from the expired session is discarded. */
export function redirectToLogin() {
  window.location.replace(new URL("/admin/login", window.location.origin));
}

/** Maps server-side validation details onto form fields and shows a toast for the overall error. */
export function applyServerErrors<T extends FieldValues>(err: unknown, setError: UseFormSetError<T>) {
  if (err instanceof ClientApiError && err.status === 401) {
    redirectToLogin();
    return;
  }
  if (err instanceof ClientApiError && err.details) {
    for (const [key, messages] of Object.entries(err.details)) {
      if (key !== "_") setError(key as Path<T>, { type: "server", message: messages[0] });
    }
  }
  toast.error(err instanceof Error ? err.message : "Something went wrong. Please try again.");
}

export const adminInputCls =
  "h-10 w-full rounded-[3px] border border-navy-900/15 bg-white px-3 text-sm text-navy-900 outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15";
