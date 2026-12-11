import { History, Layers, Sparkles, Upload } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ModeToggle } from "@/components/engine/mode-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Label, Textarea } from "@/components/ui/input";
import { ENGINES, getEngine } from "@/lib/engines";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return ENGINES.map((engine) => ({ slug: engine.slug }));
}

export async function generateMetadata({ params }: PageProps<"/engines/[slug]">): Promise<Metadata> {
  const engine = getEngine((await params).slug);
  return { title: engine?.name ?? "Engine" };
}

/** Dark work areas for timeline/viewport engines; light canvas for page and story engines (§4, pt3). */
const DARK_WORK_AREA = new Set(["kyo", "jarvis", "nexus"]);

/**
 * Shared model workspace frame (§22, §60): top bar, input panel, main work area, output, history.
 * Each engine replaces the main work area with its own editor as it is built.
 */
export default async function EnginePage({ params }: PageProps<"/engines/[slug]">) {
  const engine = getEngine((await params).slug);
  if (!engine) notFound();
  const dark = DARK_WORK_AREA.has(engine.slug);

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col">
      {/* Engine top bar */}
      <div className="flex flex-wrap items-center gap-3 border-b border-border bg-surface px-4 py-3 sm:px-6">
        <span lang="ja" className="grid size-9 place-items-center rounded-lg bg-obsidian font-bold text-sakura">
          {engine.kanji}
        </span>
        <div className="mr-auto">
          <p className="text-meta text-muted">Creation Suite</p>
          <h1 className="text-card-title font-semibold leading-tight">{engine.name}</h1>
        </div>
        <ModeToggle />
        <Badge tone="neutral">Queue idle</Badge>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-4 p-4 sm:p-6 xl:grid-cols-[22rem_1fr_18rem]">
        {/* Input panel */}
        <aside className="space-y-5 rounded-xl border border-border bg-surface p-5 shadow-soft" aria-label="Input">
          <div className="space-y-2">
            <p className="text-control font-semibold">Output</p>
            <div className="flex flex-wrap gap-1.5">
              {engine.outputs.map((o, i) => (
                <Badge key={o} tone={i === 0 ? "sakura" : "neutral"}>
                  {o}
                </Badge>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="prompt">Prompt</Label>
            <Textarea id="prompt" rows={5} placeholder={engine.promptPlaceholder} />
          </div>
          <div className="space-y-2">
            <p className="text-control font-semibold">References</p>
            <Button variant="secondary" size="sm" disabled>
              <Upload /> Upload references
            </Button>
          </div>
          <Button className="w-full" disabled>
            <Sparkles /> Generate
          </Button>
          <p className="text-meta text-muted">
            Generation goes live when this engine&apos;s model is connected to the GPU host.
          </p>
        </aside>

        {/* Main work area */}
        <section
          aria-label={engine.workArea}
          className={cn(
            "relative flex min-h-[28rem] flex-col items-center justify-center overflow-hidden rounded-xl border p-8 text-center",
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
          <Layers className={cn("relative mb-3 size-6", dark ? "text-sakura" : "text-crimson")} aria-hidden />
          <p className="relative font-display text-page-title">{engine.workArea}</p>
          <p className={cn("relative mt-2 max-w-md text-meta", dark ? "text-white/60" : "text-muted")}>
            This is where {engine.name}&apos;s editor will live. Planned:
          </p>
          <ul className={cn("relative mt-4 grid gap-1.5 text-meta sm:grid-cols-2", dark ? "text-white/80" : "text-plum")}>
            {engine.capabilities.map((c) => (
              <li key={c} className={cn("rounded-full px-3 py-1", dark ? "bg-white/[0.06]" : "bg-surface")}>
                {c}
              </li>
            ))}
          </ul>
        </section>

        {/* Output and history */}
        <aside className="space-y-4" aria-label="Output and history">
          <EmptyState icon={Sparkles} title="No results yet" className="py-10">
            Results and variations appear here.
          </EmptyState>
          <EmptyState icon={History} title="No history" className="py-10">
            Previous generations and versions.
          </EmptyState>
        </aside>
      </div>
    </div>
  );
}
