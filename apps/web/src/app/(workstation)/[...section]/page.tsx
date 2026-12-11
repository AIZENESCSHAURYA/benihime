import { ArrowLeft, Hammer } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROADMAP_ITEMS } from "@/lib/navigation";

/** Areas that are in the navigation but not built yet. Anything else is a 404. */
export function generateStaticParams() {
  return ROADMAP_ITEMS.map((item) => ({ section: item.href.slice(1).split("/") }));
}

function find(section: string[]) {
  const href = `/${section.join("/")}`;
  return ROADMAP_ITEMS.find((item) => item.href === href);
}

export async function generateMetadata({ params }: PageProps<"/[...section]">): Promise<Metadata> {
  return { title: find((await params).section)?.label ?? "Not found" };
}

export default async function RoadmapPage({ params }: PageProps<"/[...section]">) {
  const item = find((await params).section);
  if (!item) notFound();
  const Icon = item.icon ?? Hammer;

  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-xl flex-col items-center justify-center gap-5 px-6 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-blush/70 text-crimson">
        <Icon className="size-6" aria-hidden />
      </span>
      <div className="space-y-2">
        <Badge tone="sakura">{item.phase ?? "Planned"}</Badge>
        <h1 className="font-display text-page-title">{item.label}</h1>
        {item.description && <p className="text-muted">{item.description}</p>}
      </div>
      <Button variant="secondary" asChild>
        <Link href="/">
          <ArrowLeft /> Back to Workstation
        </Link>
      </Button>
    </div>
  );
}
