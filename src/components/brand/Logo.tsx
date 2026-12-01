import { cn } from "@/lib/utils";

type Variant = "default" | "white";

const PALETTE: Record<Variant, { top: string; left: string; right: string; lines: string; linesOpacity: number }> = {
  default: { top: "#B89B63", left: "#102C46", right: "#174A70", lines: "#FFFFFF", linesOpacity: 0.38 },
  white: { top: "#FFFFFF", left: "rgba(255,255,255,0.55)", right: "rgba(255,255,255,0.8)", lines: "#102C46", linesOpacity: 0.4 },
};

/**
 * SaltTerra Global symbol: a cubic salt crystal seen in isometric view. The banded right face
 * doubles as latitude lines, referencing global trade.
 */
export function LogoMark({ variant = "default", className, title }: { variant?: Variant; className?: string; title?: string }) {
  const c = PALETTE[variant];
  return (
    <svg
      viewBox="0 0 48 48"
      className={cn("shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path d="M24 3 42.2 13.5 24 24 5.8 13.5Z" fill={c.top} />
      <path d="M5.8 13.5 24 24v21L5.8 34.5Z" fill={c.left} />
      <path d="M24 24 42.2 13.5v21L24 45Z" fill={c.right} />
      <g stroke={c.lines} strokeOpacity={c.linesOpacity} strokeWidth="1.3" fill="none">
        <path d="M24 31 42.2 20.5" />
        <path d="M24 38 42.2 27.5" />
      </g>
    </svg>
  );
}

export function Logo({
  variant = "default",
  className,
  compact = false,
}: {
  variant?: Variant;
  className?: string;
  compact?: boolean;
}) {
  const white = variant === "white";
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark variant={variant} className={compact ? "h-8 w-8" : "h-9 w-9 sm:h-10 sm:w-10"} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-extrabold tracking-[0.06em]",
            compact ? "text-[15px]" : "text-[16px] sm:text-[17px]",
            white ? "text-white" : "text-navy-900",
          )}
        >
          SALTTERRA
        </span>
        <span
          className={cn(
            "mt-1 font-semibold tracking-[0.42em]",
            compact ? "text-[8.5px]" : "text-[9px] sm:text-[9.5px]",
            white ? "text-gold-300" : "text-gold-600",
          )}
        >
          GLOBAL
        </span>
      </span>
    </span>
  );
}
