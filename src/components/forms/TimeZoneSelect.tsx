"use client";

import { LocateFixed } from "lucide-react";
import { forwardRef, useMemo, type ComponentProps } from "react";
import { Select } from "@/components/ui/Field";
import { POPULAR_TIMEZONES } from "@/lib/constants";

function offsetLabel(tz: string) {
  try {
    const part = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "shortOffset" })
      .formatToParts(new Date())
      .find((p) => p.type === "timeZoneName")?.value;
    return part?.replace("GMT", "UTC") ?? "";
  } catch {
    return "";
  }
}

function prettyName(tz: string) {
  return tz.replace(/_/g, " ").replace("/", " / ");
}

export function detectTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return "";
  }
}

export const TimeZoneSelect = forwardRef<HTMLSelectElement, ComponentProps<"select"> & { invalid?: boolean }>(
  function TimeZoneSelect(props, ref) {
    const zones = useMemo(() => {
      let all: string[] = [];
      try {
        all = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.("timeZone") ?? [];
      } catch {
        all = [];
      }
      const popular = POPULAR_TIMEZONES.filter((z) => all.length === 0 || all.includes(z));
      const others = all.filter((z) => !popular.includes(z));
      return { popular, others };
    }, []);

    return (
      <Select ref={ref} {...props}>
        <optgroup label="Common time zones">
          {zones.popular.map((z) => (
            <option key={z} value={z}>
              {prettyName(z)} ({offsetLabel(z)})
            </option>
          ))}
        </optgroup>
        {zones.others.length > 0 && (
          <optgroup label="All time zones">
            {zones.others.map((z) => (
              <option key={z} value={z}>
                {prettyName(z)} ({offsetLabel(z)})
              </option>
            ))}
          </optgroup>
        )}
      </Select>
    );
  },
);

export function DetectTimeZoneButton({ onDetect }: { onDetect: (tz: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => {
        const tz = detectTimeZone();
        if (tz) onDetect(tz);
      }}
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-700 underline-offset-2 hover:underline"
    >
      <LocateFixed className="h-3.5 w-3.5" aria-hidden />
      Use my time zone
    </button>
  );
}
