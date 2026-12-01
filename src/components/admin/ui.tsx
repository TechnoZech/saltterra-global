"use client";

import { ChevronLeft, ChevronRight, Inbox, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 sm:text-[1.75rem]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className, title, description, actions }: { children: ReactNode; className?: string; title?: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <section className={cn("rounded-md border border-navy-900/10 bg-white", className)}>
      {(title || actions) && (
        <div className="flex flex-col gap-3 border-b border-navy-900/8 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            {title && <h2 className="text-base font-bold text-navy-900">{title}</h2>}
            {description && <p className="mt-0.5 text-[13px] text-muted">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
  id,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label?: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  id?: string;
}) {
  return (
    <label className={cn("inline-flex cursor-pointer items-start gap-3", disabled && "cursor-not-allowed opacity-55")}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-700",
          checked ? "bg-emerald-600" : "bg-navy-900/20",
        )}
      >
        <span
          className={cn(
            "inline-block h-5 w-5 rounded-full bg-white shadow transition-transform",
            checked ? "translate-x-[22px]" : "translate-x-0.5",
          )}
        />
      </button>
      {(label || description) && (
        <span className="min-w-0">
          {label && <span className="block text-sm font-semibold text-navy-900">{label}</span>}
          {description && <span className="block text-xs text-muted">{description}</span>}
        </span>
      )}
    </label>
  );
}

const STATUS_STYLES: Record<string, string> = {
  New: "bg-blue-50 text-blue-800 ring-blue-200",
  "New Request": "bg-blue-50 text-blue-800 ring-blue-200",
  Contacted: "bg-amber-50 text-amber-800 ring-amber-200",
  "In Discussion": "bg-violet-50 text-violet-800 ring-violet-200",
  Quoted: "bg-cyan-50 text-cyan-800 ring-cyan-200",
  Confirmed: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  Converted: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  Completed: "bg-slate-100 text-slate-700 ring-slate-200",
  Closed: "bg-slate-100 text-slate-700 ring-slate-200",
  Cancelled: "bg-red-50 text-red-700 ring-red-200",
  Published: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  Hidden: "bg-slate-100 text-slate-600 ring-slate-200",
  Active: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  Inactive: "bg-slate-100 text-slate-600 ring-slate-200",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset",
        STATUS_STYLES[status] ?? "bg-slate-100 text-slate-700 ring-slate-200",
        className,
      )}
    >
      {status}
    </span>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, description, action }: { icon?: LucideIcon; title: string; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-navy-50 text-navy-700">
        <Icon className="h-6 w-6" aria-hidden />
      </span>
      <p className="mt-4 text-base font-semibold text-navy-900">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Pagination({ page, pages, total, onChange }: { page: number; pages: number; total: number; onChange: (page: number) => void }) {
  if (total === 0) return null;
  return (
    <div className="flex items-center justify-between gap-4 border-t border-navy-900/8 px-4 py-3 text-sm text-muted sm:px-6">
      <span>
        {total} {total === 1 ? "result" : "results"}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex h-9 w-9 items-center justify-center rounded border border-navy-900/15 text-navy-900 hover:bg-navy-50 disabled:opacity-40"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="tabular-nums">
          {page} / {pages}
        </span>
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={page >= pages}
          className="inline-flex h-9 w-9 items-center justify-center rounded border border-navy-900/15 text-navy-900 hover:bg-navy-50 disabled:opacity-40"
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-0.5 py-2.5 sm:grid-cols-[10rem_1fr] sm:gap-4">
      <dt className="text-[13px] font-medium text-muted">{label}</dt>
      <dd className="text-sm break-words text-navy-900">{children || <span className="text-muted">—</span>}</dd>
    </div>
  );
}
