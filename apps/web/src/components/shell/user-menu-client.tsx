"use client";

import { LogOut, Settings, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DropdownMenu } from "radix-ui";
import { useTransition } from "react";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

const item =
  "flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-control outline-none data-highlighted:bg-blush/60 [&_svg]:size-4 [&_svg]:text-slate";

export function UserMenuClient({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function signOut() {
    startTransition(async () => {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    });
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className="grid size-9 place-items-center rounded-full bg-plum text-meta font-bold text-white ring-2 ring-transparent transition hover:ring-sakura"
        aria-label={`Account menu for ${name}`}
      >
        {initials(name) || "?"}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 w-60 rounded-lg border border-border bg-surface p-1.5 shadow-lift"
        >
          <div className="px-2.5 py-2">
            <p className="truncate text-control font-semibold">{name}</p>
            <p className="truncate text-meta text-muted">{email}</p>
          </div>
          <DropdownMenu.Separator className="my-1 h-px bg-border" />
          <DropdownMenu.Item asChild className={item}>
            <Link href="/profile">
              <User /> Profile
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild className={item}>
            <Link href="/settings">
              <Settings /> Settings
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="my-1 h-px bg-border" />
          <DropdownMenu.Item className={item} disabled={pending} onSelect={signOut}>
            <LogOut /> {pending ? "Signing out…" : "Sign out"}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
