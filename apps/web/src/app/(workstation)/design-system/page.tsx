import { Plus, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { SectionHeading } from "@/components/ui/section-heading";
import { StatusPill } from "@/components/ui/status";

export const metadata = { title: "Design system" };

const PALETTE = [
  { name: "Pure White", token: "white", hex: "#FFFFFF", use: "Main surfaces, galleries, work areas" },
  { name: "Warm Ivory", token: "ivory", hex: "#F7F3F0", use: "Page backgrounds, secondary surfaces" },
  { name: "Sakura Pink", token: "sakura", hex: "#F2A7BC", use: "Selected states, highlights" },
  { name: "Dusty Rose", token: "rose", hex: "#C9859B", use: "Secondary accent" },
  { name: "Beni Crimson", token: "crimson", hex: "#C8243C", use: "Primary actions only" },
  { name: "Obsidian Black", token: "obsidian", hex: "#171317", use: "Text, dark production regions" },
  { name: "Deep Plum", token: "plum", hex: "#38232F", use: "Layered dark surfaces" },
  { name: "Blush", token: "blush", hex: "#EAD8DF", use: "Soft panels, hover" },
  { name: "Slate", token: "slate", hex: "#716970", use: "Secondary text" },
  { name: "Border", token: "border", hex: "#E8E0E4", use: "Dividers and outlines" },
];

const TYPE = [
  { token: "text-display font-display", label: "Display · Instrument Serif", sample: "Stories worth animating" },
  { token: "text-page-title font-display", label: "Page title · Instrument Serif", sample: "Project Studio" },
  { token: "text-section-title font-semibold", label: "Section title · Manrope 600", sample: "Recent creations" },
  { token: "text-card-title font-semibold", label: "Card title · Manrope 600", sample: "Chapter two, scene three" },
  { token: "text-body", label: "Body · Manrope 400", sample: "Benihime is a professional creative-production environment with the visual soul of an anime universe." },
  { token: "text-meta text-muted", label: "Metadata · Manrope", sample: "Kage Studio · Manga page" },
  { token: "font-jp text-section-title", label: "Japanese · Noto Sans JP", sample: "紅姫 影 導 響 映 人" },
];

/** Living reference for the Sakura Noir tokens and components (master spec Part II). */
export default function DesignSystemPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 pt-10 pb-24 sm:px-8">
      <header className="space-y-2">
        <Badge tone="sakura">Sakura Noir</Badge>
        <h1 className="font-display text-display">Design system</h1>
        <p className="max-w-2xl text-muted">
          Tokens live in <code className="rounded bg-blush/60 px-1.5 py-0.5 text-meta">apps/web/src/app/globals.css</code>{" "}
          under <code className="rounded bg-blush/60 px-1.5 py-0.5 text-meta">@theme</code>. Roughly 70% white and ivory, 20% sakura
          tones, 10% crimson and obsidian accent.
        </p>
      </header>

      <section>
        <SectionHeading title="Palette" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {PALETTE.map((c) => (
            <div key={c.token} className="overflow-hidden rounded-xl border border-border bg-surface">
              <div className="h-20 border-b border-border" style={{ background: c.hex }} />
              <div className="space-y-0.5 p-3">
                <p className="text-control font-semibold">{c.name}</p>
                <p className="font-mono text-meta text-muted">
                  {c.token} · {c.hex}
                </p>
                <p className="text-meta text-muted">{c.use}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionHeading title="Typography" />
        <div className="divide-y divide-border rounded-xl border border-border bg-surface">
          {TYPE.map((t) => (
            <div key={t.label} className="grid gap-2 p-5 md:grid-cols-[14rem_1fr] md:items-baseline">
              <p className="text-meta text-muted">{t.label}</p>
              <p className={t.token} lang={t.token.includes("font-jp") ? "ja" : undefined}>
                {t.sample}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionHeading title="Buttons" />
        <div className="flex flex-wrap items-center gap-3">
          <Button>
            <Sparkles /> Primary
          </Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="soft">Soft</Button>
          <Button variant="dark">Dark</Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="sm">
            <Plus /> Small
          </Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>

      <section>
        <SectionHeading title="Status and badges" description="Status always carries a text label, never colour alone." />
        <div className="flex flex-wrap gap-2">
          <StatusPill status="queued" />
          <StatusPill status="running" />
          <StatusPill status="scheduled" />
          <StatusPill status="succeeded" />
          <StatusPill status="failed" />
          <Badge tone="sakura">Sakura</Badge>
          <Badge tone="crimson">Crimson</Badge>
          <Badge tone="dark">Dark</Badge>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div>
          <SectionHeading title="Fields" />
          <div className="space-y-4 rounded-xl border border-border bg-surface p-5">
            <div className="space-y-2">
              <Label htmlFor="ds-name">Project name</Label>
              <Input id="ds-name" placeholder="Untitled project" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ds-desc">Logline</Label>
              <Textarea id="ds-desc" placeholder="One sentence about your story" />
            </div>
          </div>
        </div>
        <div>
          <SectionHeading title="Surfaces" />
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Light card</CardTitle>
                <CardDescription>White surface, soft shadow, sakura-grey border.</CardDescription>
              </CardHeader>
              <CardContent className="text-meta text-muted">Used across the Workstation and Community.</CardContent>
            </Card>
            <div className="rounded-xl bg-obsidian p-5 text-white">
              <p className="text-card-title font-semibold">Dark production region</p>
              <p className="text-meta text-white/60">Media viewers, timelines, node canvas and 3D viewports.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
