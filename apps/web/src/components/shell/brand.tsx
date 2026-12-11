import Link from "next/link";
import { cn } from "@/lib/utils";

/** 紅 emblem + wordmark. */
export function Brand({
  compact = false,
  prefetch,
  className,
}: {
  compact?: boolean;
  /** Off on sign-in pages: Home needs a session, so prefetching it there only gets redirected. */
  prefetch?: boolean;
  className?: string;
}) {
  return (
    <Link href="/" prefetch={prefetch} className={cn("flex items-center gap-2.5", className)} aria-label="Benihime home">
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
