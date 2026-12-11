"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/** Standalone | Project toggle shown in every engine top bar (§58). */
export function ModeToggle() {
  const [mode, setMode] = useState<"standalone" | "project">("standalone");
  return (
    <div role="radiogroup" aria-label="Working mode" className="inline-flex rounded-full border border-border bg-ivory p-0.5">
      {(["standalone", "project"] as const).map((m) => (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={mode === m}
          onClick={() => setMode(m)}
          className={cn(
            "h-7 rounded-full px-3 text-meta font-semibold capitalize transition-colors",
            mode === m ? "bg-surface text-ink shadow-soft" : "text-slate hover:text-ink",
          )}
        >
          {m}
        </button>
      ))}
    </div>
  );
}
