import { BookOpenCheck, Clapperboard, FolderPlus, ImageIcon, ListTodo, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { Composer } from "@/components/workstation/composer";
import { EngineCard } from "@/components/workstation/engine-card";
import { ENGINES } from "@/lib/engines";

export const metadata = { title: "Workstation" };

/**
 * Workstation Home (§17, §57). Spacious and scrollable; each section gets room.
 * Sections that depend on user data show honest empty states until the API serves them.
 */
export default function WorkstationHome() {
  return (
    <div className="mx-auto w-full max-w-[88rem] space-y-16 px-4 pt-8 pb-24 sm:px-8">
      {/* Creative welcome area */}
      <section aria-labelledby="welcome" className="relative overflow-hidden rounded-2xl border border-border bg-surface px-5 py-10 shadow-soft sm:px-10 sm:py-14">
        <div aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sakura via-crimson to-obsidian" />
        <div aria-hidden className="absolute -top-24 -right-24 size-80 rounded-full bg-sakura/25 blur-3xl" />
        <div aria-hidden className="absolute -bottom-32 left-1/3 size-72 rounded-full bg-blush/70 blur-3xl" />
        <div className="relative mx-auto max-w-3xl animate-rise space-y-6">
          <div className="space-y-2 text-center">
            <p lang="ja" className="text-meta font-semibold text-rose">
              紅姫へようこそ
            </p>
            <h1 id="welcome" className="font-display text-[2.5rem] leading-[1.05] tracking-tight text-balance sm:text-display">
              What will you <em className="text-crimson">create</em> today?
            </h1>
          </div>
          <Composer />
        </div>
      </section>

      {/* Creation Suite */}
      <section aria-labelledby="suite">
        <SectionHeading
          id="suite"
          title="Creation Suite"
          description="Five engines. Use each one on its own, or inside a project."
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {ENGINES.map((engine, i) => (
            <EngineCard key={engine.slug} engine={engine} index={i} />
          ))}
        </div>
      </section>

      <section aria-labelledby="creations">
        <SectionHeading id="creations" title="Recent creations" description="Your latest outputs from every engine." />
        <EmptyState icon={ImageIcon} title="Nothing created yet">
          Images, pages, clips and characters you generate will appear here.
        </EmptyState>
      </section>

      <section aria-labelledby="projects">
        <SectionHeading
          id="projects"
          title="Recent projects"
          action={
            <Button variant="secondary" size="sm">
              <Plus /> New project
            </Button>
          }
        />
        <EmptyState icon={FolderPlus} title="No projects yet">
          A project holds a story, its characters, scenes, assets and episodes, and connects all five engines.
        </EmptyState>
      </section>

      <section aria-labelledby="learn">
        <SectionHeading id="learn" title="Learn by example" description="Short tutorials for each engine." />
        <EmptyState icon={BookOpenCheck} title="Tutorials are on the way">
          Short looping walkthroughs will play here once they are recorded.
        </EmptyState>
      </section>

      <section aria-labelledby="running">
        <SectionHeading id="running" title="Running and scheduled" description="Live status from the job queue." />
        <EmptyState icon={ListTodo} title="No jobs running">
          When you generate something, its real progress shows here.
        </EmptyState>
      </section>

      <p className="flex items-center justify-center gap-2 text-meta text-muted">
        <Clapperboard className="size-4" aria-hidden /> Benihime is in early development.
      </p>
    </div>
  );
}
