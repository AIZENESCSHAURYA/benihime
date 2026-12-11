"use client";

import { X } from "lucide-react";
import Link from "next/link";
import type { Route } from "next";
import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/status";
import { useCancelJob, useJobStream } from "@/hooks/use-jobs";
import { isDemoResult, TERMINAL_STATUSES, type Job } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { getEngine } from "@/lib/engines";
import { cn } from "@/lib/utils";

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      className={cn("h-1.5 overflow-hidden rounded-full bg-blush", className)}
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-sakura to-crimson transition-[width] duration-500 ease-out-soft"
        style={{ width: `${Math.round(value * 100)}%` }}
      />
    </div>
  );
}

/** One job with live status (§57 Running and Scheduled). Subscribes to SSE while active. */
export function JobRow({ job, showEngine = true }: { job: Job; showEngine?: boolean }) {
  useJobStream(job);
  const cancel = useCancelJob();
  const engine = getEngine(job.engine);
  const active = !TERMINAL_STATUSES.has(job.status);

  return (
    <li className="flex items-center gap-4 rounded-lg border border-border bg-surface px-4 py-3">
      {showEngine && engine && (
        <Link
          href={`/engines/${engine.slug}` as Route}
          lang="ja"
          title={engine.name}
          className="grid size-9 shrink-0 place-items-center rounded-lg bg-obsidian font-bold text-sakura"
        >
          {engine.kanji}
        </Link>
      )}
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex items-center gap-2">
          <p className="truncate text-control font-semibold">{job.prompt}</p>
        </div>
        <p className="truncate text-meta text-muted">
          {engine?.name} · {job.output} · {timeFormat.format(new Date(job.created_at))}
          {job.message && active ? ` · ${job.message}` : ""}
          {job.status === "failed" && job.error ? ` · ${job.error}` : ""}
        </p>
        {job.status === "running" && <ProgressBar value={job.progress} />}
      </div>
      {isDemoResult(job) && <Badge tone="crimson">Demo</Badge>}
      <StatusPill status={job.status} />
      {active && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Cancel job"
          disabled={cancel.isPending}
          onClick={() => cancel.mutate(job.id)}
        >
          <X />
        </Button>
      )}
    </li>
  );
}
