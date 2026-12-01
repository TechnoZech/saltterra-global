"use client";

import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Editable list of short strings (features, applications, packaging options, ports, etc.). */
export function ListEditor({
  value,
  onChange,
  placeholder = "Add an item",
  suggestions = [],
  max = 30,
  id,
}: {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  suggestions?: readonly string[];
  max?: number;
  id?: string;
}) {
  const [draft, setDraft] = useState("");

  const add = (text: string) => {
    const t = text.trim();
    if (!t || value.includes(t) || value.length >= max) return;
    onChange([...value, t]);
    setDraft("");
  };
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  const unusedSuggestions = suggestions.filter((s) => !value.includes(s));

  return (
    <div>
      {value.length > 0 && (
        <ul className="mb-2 divide-y divide-navy-900/8 rounded border border-navy-900/12 bg-white">
          {value.map((item, i) => (
            <li key={item} className="flex items-center gap-2 py-1.5 pr-1.5 pl-3 text-sm text-navy-900">
              <span className="min-w-0 flex-1 break-words">{item}</span>
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded p-1.5 text-muted hover:bg-navy-50 disabled:opacity-30" aria-label={`Move ${item} up`}>
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} className="rounded p-1.5 text-muted hover:bg-navy-50 disabled:opacity-30" aria-label={`Move ${item} down`}>
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} className="rounded p-1.5 text-red-700 hover:bg-red-50" aria-label={`Remove ${item}`}>
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <input
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(draft);
            }
          }}
          placeholder={placeholder}
          maxLength={200}
          disabled={value.length >= max}
          className="h-10 min-w-0 flex-1 rounded-[3px] border border-navy-900/15 bg-white px-3 text-sm text-navy-900 outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
        />
        <button
          type="button"
          onClick={() => add(draft)}
          disabled={!draft.trim()}
          className="inline-flex h-10 items-center gap-1.5 rounded-[3px] border border-navy-900/15 bg-white px-3 text-sm font-semibold text-navy-900 hover:bg-navy-50 disabled:opacity-45"
        >
          <Plus className="h-4 w-4" /> Add
        </button>
      </div>
      {unusedSuggestions.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {unusedSuggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => add(s)}
              className={cn("rounded-full border border-dashed border-navy-900/20 px-2.5 py-0.5 text-xs text-muted hover:border-navy-700 hover:text-navy-900")}
            >
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
