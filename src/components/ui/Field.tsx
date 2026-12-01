import { forwardRef, type ComponentProps, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const control =
  "block w-full rounded-[3px] border bg-white px-3.5 text-[15px] text-ink placeholder:text-muted/60 transition-colors duration-150 outline-none focus:border-navy-700 focus:ring-3 focus:ring-navy-700/12 disabled:bg-mist/50 disabled:text-muted";

function stateClass(invalid?: boolean) {
  return invalid ? "border-red-600/70 focus:border-red-600 focus:ring-red-600/12" : "border-navy-900/15 hover:border-navy-900/30";
}

export function Field({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-semibold text-navy-900">
        {label}
        {required ? (
          <span className="ml-0.5 text-gold-600" aria-hidden>
            *
          </span>
        ) : (
          <span className="ml-1.5 text-xs font-normal text-muted">(optional)</span>
        )}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="mt-1.5 text-[13px] text-red-700">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

type Invalid = { invalid?: boolean };

export const Input = forwardRef<HTMLInputElement, ComponentProps<"input"> & Invalid>(function Input(
  { className, invalid, ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid && props.id ? `${props.id}-error` : undefined}
      className={cn(control, "h-11", stateClass(invalid), className)}
      {...props}
    />
  );
});

export const Textarea = forwardRef<HTMLTextAreaElement, ComponentProps<"textarea"> & Invalid>(function Textarea(
  { className, invalid, rows = 4, ...props },
  ref,
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid && props.id ? `${props.id}-error` : undefined}
      className={cn(control, "resize-y py-2.5 leading-relaxed", stateClass(invalid), className)}
      {...props}
    />
  );
});

export const Select = forwardRef<HTMLSelectElement, ComponentProps<"select"> & Invalid>(function Select(
  { className, invalid, children, ...props },
  ref,
) {
  return (
    <div className="relative">
      <select
        ref={ref}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid && props.id ? `${props.id}-error` : undefined}
        className={cn(control, "h-11 cursor-pointer appearance-none pr-10", stateClass(invalid), className)}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
    </div>
  );
});
