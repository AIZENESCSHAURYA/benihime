import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EngineWorkspace } from "@/components/engine/engine-workspace";
import { ModeToggle } from "@/components/engine/mode-toggle";
import { ENGINES, getEngine } from "@/lib/engines";

export function generateStaticParams() {
  return ENGINES.map((engine) => ({ slug: engine.slug }));
}

export async function generateMetadata({ params }: PageProps<"/engines/[slug]">): Promise<Metadata> {
  const engine = getEngine((await params).slug);
  return { title: engine?.name ?? "Engine" };
}

/** Engine workspace frame (§22, §60). Each engine replaces the main work area as it's built. */
export default async function EnginePage({ params }: PageProps<"/engines/[slug]">) {
  const engine = getEngine((await params).slug);
  if (!engine) notFound();

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col">
      <div className="flex flex-wrap items-center gap-3 border-b border-border bg-surface px-4 py-3 sm:px-6">
        <span lang="ja" className="grid size-9 place-items-center rounded-lg bg-obsidian font-bold text-sakura">
          {engine.kanji}
        </span>
        <div className="mr-auto">
          <p className="text-meta text-muted">Creation Suite</p>
          <h1 className="text-card-title font-semibold leading-tight">{engine.name}</h1>
        </div>
        <ModeToggle />
      </div>
      <EngineWorkspace engine={engine} />
    </div>
  );
}
