"use client";

import { format, parse } from "date-fns";
import { CalendarDays, ChevronDown } from "lucide-react";
import { useState } from "react";
import { DayPicker } from "react-day-picker";
import { cn } from "@/lib/utils";

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Inline-expanding calendar (works inside scrollable modals and on small screens). Value is YYYY-MM-DD. */
export function DatePicker({
  id,
  value,
  onChange,
  invalid,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const today = startOfToday();
  const maxDate = new Date(today);
  maxDate.setFullYear(maxDate.getFullYear() + 1);
  const selected = value ? parse(value, "yyyy-MM-dd", new Date()) : undefined;

  return (
    <div>
      <button
        id={id}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={`${id}-calendar`}
        aria-describedby={invalid ? `${id}-error` : undefined}
        className={cn(
          "flex h-11 w-full items-center gap-2.5 rounded-[3px] border bg-white px-3.5 text-left text-[15px] transition-colors outline-none focus-visible:border-navy-700 focus-visible:ring-3 focus-visible:ring-navy-700/12",
          invalid ? "border-red-600/70" : "border-navy-900/15 hover:border-navy-900/30",
        )}
      >
        <CalendarDays className="h-4 w-4 text-muted" aria-hidden />
        <span className={cn("flex-1", !selected && "text-muted/70")}>
          {selected ? format(selected, "EEEE, d MMMM yyyy") : "Select a date"}
        </span>
        <ChevronDown className={cn("h-4 w-4 text-muted transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      {open && (
        <div id={`${id}-calendar`} className="mt-2 flex justify-center rounded-[3px] border border-navy-900/12 bg-white p-2 sm:justify-start">
          <DayPicker
            mode="single"
            selected={selected}
            onSelect={(d) => {
              onChange(d ? format(d, "yyyy-MM-dd") : "");
              if (d) setOpen(false);
            }}
            disabled={[{ before: today }, { after: maxDate }]}
            startMonth={today}
            endMonth={maxDate}
            defaultMonth={selected ?? today}
            weekStartsOn={1}
            showOutsideDays
          />
        </div>
      )}
    </div>
  );
}
