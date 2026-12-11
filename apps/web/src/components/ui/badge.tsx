import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-meta font-semibold [&_svg]:size-3.5",
  {
    variants: {
      tone: {
        neutral: "bg-ivory text-slate ring-1 ring-border ring-inset",
        sakura: "bg-sakura/25 text-plum",
        crimson: "bg-crimson/10 text-crimson",
        dark: "bg-obsidian/80 text-white backdrop-blur",
        success: "bg-success/10 text-success",
        warning: "bg-warning/10 text-warning",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export function Badge({ className, tone, ...props }: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
