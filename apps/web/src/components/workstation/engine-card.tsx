"use client";

import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import type { Route } from "next";
import type { Engine } from "@/lib/engines";

/**
 * Tall dark engine card (§18, §57). The spec calls for a real looping MP4/WebM per engine;
 * those clips don't exist yet, so the card shows a designed poster frame and says so.
 * When clips land, pass `previewSrc` and render a muted, looping <video> with this poster.
 */
export function EngineCard({ engine, index }: { engine: Engine; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        href={`/engines/${engine.slug}` as Route}
        className="group relative flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-2xl bg-obsidian p-5 text-white shadow-soft transition-shadow duration-300 hover:shadow-lift"
      >
        {/* Poster frame */}
        <div
          aria-hidden
          className="absolute inset-0 transition-transform duration-700 ease-out-soft group-hover:scale-[1.04]"
          style={{
            background: `radial-gradient(120% 70% at ${20 + index * 15}% 10%, rgb(242 167 188 / 0.38), transparent 60%),
              radial-gradient(90% 60% at 100% 100%, rgb(200 36 60 / 0.35), transparent 65%),
              linear-gradient(160deg, #38232f 0%, #171317 70%)`,
          }}
        />
        <span
          lang="ja"
          aria-hidden
          className="pointer-events-none absolute -top-4 right-2 font-jp text-[9rem] leading-none font-bold text-white/[0.07] transition-transform duration-700 ease-out-soft group-hover:-translate-y-2"
        >
          {engine.kanji}
        </span>
        <span className="absolute top-4 left-4 rounded-full bg-white/10 px-2.5 py-1 text-[0.7rem] font-semibold text-white/80 backdrop-blur">
          Preview clip coming
        </span>

        <div className="relative space-y-1.5">
          <p className="text-meta font-semibold text-sakura">{engine.medium}</p>
          <h3 className="flex items-center gap-2 font-display text-[1.9rem] leading-none">
            {engine.name}
            <ArrowUpRight className="size-5 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
          </h3>
          <p className="text-meta text-white/70">{engine.summary}</p>
        </div>
        <span aria-hidden className="absolute inset-x-5 bottom-0 h-0.5 origin-left scale-x-0 bg-sakura transition-transform duration-500 group-hover:scale-x-100" />
      </Link>
    </motion.div>
  );
}
