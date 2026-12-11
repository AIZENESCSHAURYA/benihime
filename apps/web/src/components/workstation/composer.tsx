"use client";

import { ChevronDown, Loader2, Mic, Paperclip, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { DropdownMenu } from "radix-ui";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { useCreateJob, useEngineOnline } from "@/hooks/use-jobs";
import { ENGINES, type EngineSlug } from "@/lib/engines";
import { cn } from "@/lib/utils";

const SUGGESTIONS: { label: string; engine: EngineSlug; output: string }[] = [
  { label: "Create a manga page", engine: "kage", output: "Manga page" },
  { label: "Plan a story", engine: "guider", output: "Story outline" },
  { label: "Storyboard an episode", engine: "kyo", output: "Episode draft" },
  { label: "Generate a video clip", engine: "jarvis", output: "Video clip" },
  { label: "Design a character", engine: "nexus", output: "Character sheet" },
];

/**
 * Creative composer (§17, §57). Generate queues a real job and opens the engine workspace,
 * where live progress streams in. It is enabled only while a GPU worker for the engine is online.
 */
export function Composer() {
  const [engineSlug, setEngineSlug] = useState<EngineSlug>("kage");
  const engine = ENGINES.find((e) => e.slug === engineSlug)!;
  const [output, setOutput] = useState(engine.outputs[0]);
  const [prompt, setPrompt] = useState("");
  const router = useRouter();
  const { online, isPending: checking } = useEngineOnline(engineSlug);
  const create = useCreateJob();

  function generate() {
    if (!prompt.trim()) return;
    create.mutate(
      { engine: engineSlug, output, prompt: prompt.trim() },
      { onSuccess: () => router.push(`/engines/${engineSlug}` as Route) },
    );
  }

  function pickEngine(slug: EngineSlug, nextOutput?: string) {
    const next = ENGINES.find((e) => e.slug === slug)!;
    setEngineSlug(slug);
    setOutput(nextOutput ?? next.outputs[0]);
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-surface p-3 shadow-lift sm:p-4">
        <label htmlFor="composer" className="sr-only">
          Prompt
        </label>
        <textarea
          id="composer"
          rows={3}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={engine.promptPlaceholder}
          className="w-full resize-none bg-transparent px-2 pt-1 text-[1.05rem] leading-relaxed text-ink outline-none placeholder:text-slate/70 focus-visible:outline-none"
        />

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Tooltip content="Attach references (coming with uploads)">
            <span>
              <Button variant="secondary" size="icon-sm" aria-label="Attach references" disabled>
                <Paperclip />
              </Button>
            </span>
          </Tooltip>

          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <Button variant="dark" size="sm" aria-label="Choose engine">
                <span lang="ja" aria-hidden className="text-sakura">
                  {engine.kanji}
                </span>
                {engine.name}
                <ChevronDown className="opacity-70" />
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                sideOffset={6}
                align="start"
                className="z-50 min-w-60 rounded-lg border border-border bg-surface p-1.5 shadow-lift"
              >
                {ENGINES.map((e) => (
                  <DropdownMenu.Item
                    key={e.slug}
                    onSelect={() => pickEngine(e.slug)}
                    className="flex cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 text-control outline-none data-highlighted:bg-blush/60"
                  >
                    <span
                      lang="ja"
                      className="grid size-7 place-items-center rounded-md bg-obsidian text-sm font-bold text-sakura"
                    >
                      {e.kanji}
                    </span>
                    <span className="flex flex-col">
                      <span className="font-semibold text-ink">{e.name}</span>
                      <span className="text-meta text-muted">{e.medium}</span>
                    </span>
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>

          <div role="radiogroup" aria-label="Output type" className="flex flex-wrap gap-1">
            {engine.outputs.map((o) => (
              <button
                key={o}
                type="button"
                role="radio"
                aria-checked={o === output}
                onClick={() => setOutput(o)}
                className={cn(
                  "h-8 rounded-full px-3 text-control font-medium transition-colors",
                  o === output ? "bg-sakura/30 text-plum" : "text-slate hover:bg-blush/50",
                )}
              >
                {o}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Tooltip content="Voice input (coming later)">
              <span>
                <Button variant="ghost" size="icon-sm" aria-label="Voice input" disabled>
                  <Mic />
                </Button>
              </span>
            </Tooltip>
            <Button
              onClick={generate}
              disabled={!online || !prompt.trim() || create.isPending}
              aria-describedby="composer-note"
            >
              {create.isPending ? <Loader2 className="animate-spin" /> : <Sparkles />} Generate
            </Button>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={engine.slug}
          id="composer-note"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
          className="px-1 text-meta text-muted"
        >
          {create.isError
            ? create.error.message
            : checking || online
              ? `${engine.name}: ${engine.summary}`
              : `${engine.name}: ${engine.summary} No GPU worker is online for it yet, so generation is off.`}
        </motion.p>
      </AnimatePresence>

      <ul className="flex flex-wrap gap-2" aria-label="Suggestions">
        {SUGGESTIONS.map((s) => (
          <li key={s.label}>
            <button
              type="button"
              onClick={() => pickEngine(s.engine, s.output)}
              className="h-9 rounded-full border border-border bg-surface/80 px-4 text-control font-medium text-plum transition-colors hover:border-sakura hover:bg-blush/40"
            >
              {s.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
