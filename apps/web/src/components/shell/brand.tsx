import Link from "next/link";
import { cn } from "@/lib/utils";

/** 紅 emblem + wordmark. */
export function Brand({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5", className)} aria-label="Benihime home">
      <span
        lang="ja"
        className="grid size-9 shrink-0 place-items-center rounded-lg bg-obsidian text-lg font-bold text-sakura shadow-soft"
      >
        紅
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[1.45rem] leading-none tracking-tight">Benihime</span>
          <span lang="ja" className="mt-0.5 text-[0.68rem] text-muted">
            紅姫 Creative Studio
          </span>
        </span>
      )}
    </Link>
  );
}
