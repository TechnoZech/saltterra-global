import { InView } from "@/components/ui/InView";
import { WORLD_DOTS_PATH } from "@/data/world-dots";
import { COUNTRY_COORDINATES, HUB_COUNTRY, project } from "@/lib/geo";
import { cn } from "@/lib/utils";
import type { DestinationMarket } from "@/types";

type LabelPos = { dx: number; dy: number; anchor: "start" | "end" | "middle" };
const LABELS: Record<string, LabelPos> = {
  India: { dx: 0, dy: 6.2, anchor: "middle" },
  Oman: { dx: -1.8, dy: 3.6, anchor: "end" },
  "United Arab Emirates": { dx: -1.8, dy: -1.6, anchor: "end" },
  Maldives: { dx: 1.8, dy: 1, anchor: "start" },
  Malaysia: { dx: -1.6, dy: 3.6, anchor: "end" },
  Vietnam: { dx: 1.8, dy: 1, anchor: "start" },
  China: { dx: 1.8, dy: 1, anchor: "start" },
  Malawi: { dx: 1.8, dy: 1, anchor: "start" },
};

function arcPath(from: { x: number; y: number }, to: { x: number; y: number }) {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  const lift = Math.min(dist * 0.32, 18);
  // control point perpendicular to the chord, biased upwards
  let nx = -dy / dist;
  let ny = dx / dist;
  if (ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  return `M${from.x.toFixed(2)} ${from.y.toFixed(2)} Q${(mx + nx * lift).toFixed(2)} ${(my + ny * lift).toFixed(2)} ${to.x.toFixed(2)} ${to.y.toFixed(2)}`;
}

/**
 * Dotted world map with trade lanes from India. Rendered on the server as static SVG; the
 * InView wrapper only toggles a data attribute to start the CSS line-drawing animation.
 */
export function WorldMap({
  markets,
  tone = "light",
  viewBox = "190 36 126 80",
  className,
}: {
  markets: DestinationMarket[];
  tone?: "light" | "dark";
  viewBox?: string;
  className?: string;
}) {
  const hubCoords = COUNTRY_COORDINATES[HUB_COUNTRY];
  const hub = project(hubCoords[0], hubCoords[1]);
  const plotted = markets
    .map((m) => ({ ...m, coords: COUNTRY_COORDINATES[m.country] }))
    .filter((m): m is DestinationMarket & { coords: [number, number] } => Boolean(m.coords))
    .map((m) => ({ ...m, point: project(m.coords[0], m.coords[1]) }));

  const dark = tone === "dark";

  return (
    <InView className={cn("world-map relative", className)}>
      <svg viewBox={viewBox} className="h-auto w-full" role="img" aria-label="Map of export destinations from India">
        <path
          d={WORLD_DOTS_PATH}
          stroke={dark ? "rgba(255,255,255,0.16)" : "rgba(16,44,70,0.16)"}
          strokeWidth={1.05}
          strokeLinecap="round"
          fill="none"
        />
        {plotted.map((m, i) => (
          <path
            key={`arc-${m.country}`}
            d={arcPath(hub, m.point)}
            fill="none"
            stroke={m.status === "current" ? "#B89B63" : dark ? "rgba(255,255,255,0.55)" : "#4A7AA0"}
            strokeWidth={m.status === "current" ? 0.55 : 0.4}
            strokeLinecap="round"
            pathLength={1}
            className={m.status === "current" ? "map-arc-current" : "map-arc-target"}
            style={{ animationDelay: `${0.15 * i}s` }}
          />
        ))}
        {plotted.map((m) => {
          const label = LABELS[m.country] ?? { dx: 1.8, dy: 1, anchor: "start" as const };
          const current = m.status === "current";
          return (
            <g key={`pt-${m.country}`}>
              {current ? (
                <circle cx={m.point.x} cy={m.point.y} r={1.25} fill="#B89B63" stroke={dark ? "#102C46" : "#fff"} strokeWidth={0.45} />
              ) : (
                <circle cx={m.point.x} cy={m.point.y} r={1.05} fill={dark ? "#102C46" : "#fff"} stroke={dark ? "#fff" : "#4A7AA0"} strokeWidth={0.45} />
              )}
              <text
                x={m.point.x + label.dx}
                y={m.point.y + label.dy}
                textAnchor={label.anchor}
                fontSize={3}
                fontWeight={current ? 700 : 500}
                fill={dark ? (current ? "#fff" : "rgba(255,255,255,0.7)") : current ? "#102C46" : "#5B6B78"}
                className="select-none"
              >
                {m.country === "United Arab Emirates" ? "UAE" : m.country}
              </text>
            </g>
          );
        })}
        <g>
          <circle cx={hub.x} cy={hub.y} r={2} fill="none" stroke="#B89B63" strokeWidth={0.4} className="map-pulse" />
          <circle cx={hub.x} cy={hub.y} r={1.7} fill={dark ? "#fff" : "#102C46"} />
          <circle cx={hub.x} cy={hub.y} r={0.7} fill="#B89B63" />
          <text
            x={hub.x + (LABELS.India?.dx ?? 0)}
            y={hub.y + (LABELS.India?.dy ?? 5)}
            textAnchor="middle"
            fontSize={3.2}
            fontWeight={800}
            fill={dark ? "#fff" : "#102C46"}
          >
            Kutch, India
          </text>
        </g>
      </svg>
    </InView>
  );
}
