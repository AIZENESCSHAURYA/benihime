import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <p lang="ja" className="font-jp text-6xl font-bold text-sakura">
        迷子
      </p>
      <h1 className="font-display text-page-title">This page wandered off</h1>
      <p className="text-muted">We couldn&apos;t find what you were looking for.</p>
      <Button asChild>
        <Link href="/">Back to Workstation</Link>
      </Button>
    </main>
  );
}
