import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const field =
  "w-full rounded-md border border-border bg-surface px-3.5 text-body text-ink placeholder:text-slate/80 transition-shadow outline-none focus-visible:border-rose focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-sakura/40 disabled:opacity-60 aria-invalid:border-crimson aria-invalid:ring-crimson/20";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(field, "h-10", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(field, "min-h-24 resize-none py-3", className)} {...props} />;
}

export function Label({ className, ...props }: ComponentProps<"label">) {
  return <label className={cn("text-control font-semibold text-ink", className)} {...props} />;
}
