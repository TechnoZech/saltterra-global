import { cn } from "@/lib/utils";
import type { DestinationMarket } from "@/types";

/** Confirmed export destinations and target markets, kept visually distinct. */
export function MarketLists({
  current,
  target,
  tone = "light",
  className,
}: {
  current: DestinationMarket[];
  target: DestinationMarket[];
  tone?: "light" | "dark";
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <div className={cn("grid gap-8 sm:grid-cols-2", className)}>
      {current.length > 0 && (
        <div>
          <p className={cn("flex items-center gap-2.5 text-xs font-bold tracking-[0.18em] uppercase", dark ? "text-white" : "text-navy-900")}>
            <span className="h-2.5 w-2.5 rounded-full bg-gold-500" aria-hidden />
            Current export destinations
          </p>
          <ul className="mt-4 space-y-2.5">
            {current.map((m) => (
              <li
                key={m.country}
                className={cn("border-b pb-2.5 text-lg font-semibold", dark ? "border-white/10 text-white" : "border-navy-900/10 text-navy-900")}
              >
                {m.country}
                {m.note && <span className={cn("mt-0.5 block text-sm font-normal", dark ? "text-white/60" : "text-muted")}>{m.note}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {target.length > 0 && (
        <div>
          <p className={cn("flex items-center gap-2.5 text-xs font-bold tracking-[0.18em] uppercase", dark ? "text-white/80" : "text-muted")}>
            <span className={cn("h-2.5 w-2.5 rounded-full border-[1.5px]", dark ? "border-white" : "border-navy-600")} aria-hidden />
            Target markets
          </p>
          <ul className="mt-4 space-y-2.5">
            {target.map((m) => (
              <li
                key={m.country}
                className={cn("border-b border-dashed pb-2.5 text-lg font-medium", dark ? "border-white/15 text-white/75" : "border-navy-900/15 text-muted")}
              >
                {m.country}
                {m.note && <span className="mt-0.5 block text-sm font-normal opacity-80">{m.note}</span>}
              </li>
            ))}
          </ul>
          <p className={cn("mt-4 text-xs leading-relaxed", dark ? "text-white/50" : "text-muted")}>
            Markets we are actively developing; not yet regular export destinations.
          </p>
        </div>
      )}
    </div>
  );
}
