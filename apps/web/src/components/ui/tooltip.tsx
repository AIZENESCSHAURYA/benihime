"use client";

import { Tooltip as T } from "radix-ui";
import type { ReactNode } from "react";

/** Small dark tooltip. Requires the Tooltip.Provider in app/providers.tsx. */
export function Tooltip({
  content,
  side = "bottom",
  children,
}: {
  content: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  children: ReactNode;
}) {
  return (
    <T.Root>
      <T.Trigger asChild>{children}</T.Trigger>
      <T.Portal>
        <T.Content
          side={side}
          sideOffset={6}
          className="z-50 rounded-md bg-obsidian px-2.5 py-1.5 text-meta font-medium text-white shadow-lift"
        >
          {content}
        </T.Content>
      </T.Portal>
    </T.Root>
  );
}
