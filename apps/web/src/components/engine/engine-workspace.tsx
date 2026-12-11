"use client";

import { History, Layers, Loader2, Sparkles, Upload } from "lucide-react";
import { useState } from "react";
import { JobRow, ProgressBar } from "@/components/jobs/job-row";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Label, Textarea } from "@/components/ui/input";
import { StatusPill } from "@/components/ui/status";
import { useCreateJob, useEngineOnline, useJobs } from "@/hooks/use-jobs";
import { isDemoResult, resultImages, type Job } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import type { Engine } from "@/lib/engines";
import { cn } from "@/lib/utils";

const DARK_WORK_AREA = new Set(["kyo", "jarvis", "nexus"]);

/**
 * Shared engine workspace (§22, §60): input panel, main work area, output and history.
 * Generate is enabled only when a GPU worker for this engine is online.
 */
export function EngineWorkspace({ engine }: { engine: Engine }) {
  const [output, setOutput] = useState(engine.outputs[0]);
  const [prompt, setPrompt] = useState("");
  const { online, isPending: checking } = useEngineOnline(engine.slug);
  const jobs = useJobs(engine.slug);
  const create = useCreateJob();
  const latest = jobs.data?.[0];
  const dark = DARK_WORK_AREA.has(engine.slug);

  function generate(event: React.FormEvent) {
    event.preventDefault();
    if (!prompt.trim()) return;
    create.mutate({ engine: engine.slug, output, prompt: prompt.trim() });
  }

  return (
    <div className="grid flex-1 grid-cols-1 gap-4 p-4 sm:p-6 xl:grid-cols-[22rem_1fr_20rem]">
      {/* Input panel */}
      <form onSubmit={generate} className="space-y-5 rounded-xl border border-border bg-surface p-5 shadow-soft" aria-label="Input">
        <div className="space-y-2">
          <p className="text-control font-semibold" id="output-label">
            Output
          </p>
          <div role="radiogroup" aria-labelledby="output-label" className="flex flex-wrap gap-1.5">
            {engine.outputs.map((o) => (
              <button
                key={o}
                type="button"
                role="radio"
                aria-checked={o === output}
                onClick={() => setOutput(o)}
                className={cn(
                  "h-7 rounded-full px-3 text-meta font-semibold transition-colors",
                  o === output ? "bg-sakura/30 text-plum" : "bg-ivory text-slate ring-1 ring-border ring-inset hover:text-ink",
                )}
              >
                {o}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="prompt">Prompt</Label>
          <Textarea
            id="prompt"
            rows={5}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={engine.promptPlaceholder}
            maxLength={4000}
          />
        </div>
        <div className="space-y-2">
          <p className="text-control font-semibold">References</p>
          <Button type="button" variant="secondary" size="sm" disabled>
            <Upload /> Upload references
          </Button>
        </div>
        <Button type="submit" className="w-full" disabled={!online || !prompt.trim() || create.isPending}>
          {create.isPending ? <Loader2 className="animate-spin" /> : <Sparkles />} Generate
        </Button>
        <p className="text-meta text-muted" aria-live="polite">
          {create.isError
            ? create.error.message
            : checking
              ? "Checking for a GPU worker…"
              : online
                ? `${engine.name} is online.`
                : `No GPU worker is online for ${engine.name} yet, so generation is off.`}
        </p>
      </form>

      {/* Main work area */}
      <section
        aria-label={engine.workArea}
        className={cn(
          "relative flex min-h-[28rem] flex-col items-center justify-center overflow-hidden rounded-xl border p-6 text-center",
          dark ? "border-plum bg-obsidian text-white" : "border-border bg-ivory",
        )}
      >
        <span
          lang="ja"
          aria-hidden
          className={cn(
            "pointer-events-none absolute font-jp text-[16rem] font-bold leading-none",
            dark ? "text-white/[0.04]" : "text-plum/[0.05]",
          )}
        >
          {engine.kanji}
        </span>
        {latest ? <LatestJob job={latest} dark={dark} /> : <Planned engine={engine} dark={dark} />}
      </section>

      {/* History */}
      <aside className="space-y-3" aria-label="History">
        <h2 className="flex items-center gap-2 text-control font-semibold">
          <History className="size-4 text-slate" aria-hidden /> History
        </h2>
        {jobs.data && jobs.data.length > 0 ? (
          <ul className="space-y-2">
            {jobs.data.map((job) => (
              <JobRow key={job.id} job={job} showEngine={false} />
            ))}
          </ul>
        ) : (
          <EmptyState icon={History} title="No history" className="py-10">
            Your {engine.name} generations will be listed here.
          </EmptyState>
        )}
      </aside>
    </div>
  );
}

function Planned({ engine, dark }: { engine: Engine; dark: boolean }) {
  return (
    <>
      <Layers className={cn("relative mb-3 size-6", dark ? "text-sakura" : "text-crimson")} aria-hidden />
      <p className="relative font-display text-page-title">{engine.workArea}</p>
      <p className={cn("relative mt-2 max-w-md text-meta", dark ? "text-white/60" : "text-muted")}>
        Your results will appear here. Planned for {engine.name}:
      </p>
      <ul className={cn("relative mt-4 grid gap-1.5 text-meta sm:grid-cols-2", dark ? "text-white/80" : "text-plum")}>
        {engine.capabilities.map((c) => (
          <li key={c} className={cn("rounded-full px-3 py-1", dark ? "bg-white/[0.06]" : "bg-surface")}>
            {c}
          </li>
        ))}
      </ul>
    </>
  );
}

/** Media-first (§8): outputs shown large, uncropped (object-contain). */
function LatestJob({ job, dark }: { job: Job; dark: boolean }) {
  const images = resultImages(job);
  if (job.status === "succeeded" && images.length > 0) {
    return (
      <div className="relative w-full space-y-3">
        {isDemoResult(job) && (
          <Badge tone="crimson" className="mx-auto">
            Demo output · no model connected yet
          </Badge>
        )}
        <div className="grid gap-3">
        {images.map((src) => (
          // Worker outputs come from storage URLs; next/image remote config lands with R2.
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} src={src} alt={job.prompt} className="max-h-[36rem] w-full rounded-lg object-contain" />
        ))}
        </div>
      </div>
    );
  }
  return (
    <div className="relative w-full max-w-md space-y-4">
      <StatusPill status={job.status} />
      <p className="font-display text-section-title">{job.prompt}</p>
      {job.status === "running" && <ProgressBar value={job.progress} />}
      <p className={cn("text-meta", dark ? "text-white/60" : "text-muted")}>
        {job.status === "queued" && "Waiting for a GPU worker to pick this up."}
        {job.status === "running" && (job.message ?? "Generating")}
        {job.status === "failed" && (job.error ?? "The worker reported an error.")}
        {job.status === "canceled" && "You canceled this job."}
        {job.status === "succeeded" && "Done. The worker returned no images to preview."}
      </p>
    </div>
  );
}
