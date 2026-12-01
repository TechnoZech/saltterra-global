"use client";

import { useCallback, useEffect, useState } from "react";
import { redirectToLogin } from "@/components/admin/form-utils";
import { ClientApiError, apiFetch } from "@/lib/client-api";

export type ListResponse<T, F> = { items: T[]; total: number; page: number; pageSize: number; pages: number; facets: F };

/** Fetches a paginated admin list whenever the query changes; stale responses are ignored. */
export function useAdminList<T, F>(endpoint: string, query: Record<string, string | number>) {
  const [data, setData] = useState<ListResponse<T, F> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [settledKey, setSettledKey] = useState<string | null>(null);
  const qs = new URLSearchParams(
    Object.entries(query)
      .filter(([, v]) => v !== "" && v !== undefined)
      .map(([k, v]) => [k, String(v)]),
  ).toString();
  const requestKey = `${endpoint}?${qs}#${tick}`;

  useEffect(() => {
    let cancelled = false;
    apiFetch<ListResponse<T, F>>(`${endpoint}?${qs}`)
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ClientApiError && err.status === 401) {
          redirectToLogin();
          return;
        }
        setError(err instanceof Error ? err.message : "Could not load data.");
      })
      .finally(() => {
        if (!cancelled) setSettledKey(requestKey);
      });
    return () => {
      cancelled = true;
    };
  }, [endpoint, qs, requestKey]);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  return { data, setData, loading: settledKey !== requestKey, error, reload };
}

export function useDebounced<T>(value: T, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
