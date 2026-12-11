"use client";

import { Bell, CircleHelp, Menu, Plus, Search, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import type { ReactNode } from "react";
import { useUI } from "@/stores/ui";

/** Top bar per §57: search, help, notifications, invite team, new project. */
export function Topbar({ account }: { account: ReactNode }) {
  const setMobileNav = useUI((s) => s.setMobileNav);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border/70 bg-canvas/85 px-4 backdrop-blur-md sm:px-6">
      <Button
        variant="ghost"
        size="icon-sm"
        className="lg:hidden"
        onClick={() => setMobileNav(true)}
        aria-label="Open navigation"
      >
        <Menu />
      </Button>

      <label className="flex h-10 w-full max-w-md items-center gap-2.5 rounded-full border border-border bg-surface px-4 text-slate focus-within:ring-3 focus-within:ring-sakura/40">
        <Search className="size-4 shrink-0" aria-hidden />
        <input
          type="search"
          placeholder="Search projects, characters, assets"
          aria-label="Search"
          className="w-full bg-transparent text-control text-ink outline-none placeholder:text-slate/80 focus-visible:outline-none"
        />
      </label>

      <div className="ml-auto flex items-center gap-1.5">
        <Tooltip content="Help">
          <Button variant="ghost" size="icon-sm" aria-label="Help" className="hidden sm:inline-flex">
            <CircleHelp />
          </Button>
        </Tooltip>
        <Tooltip content="Notifications">
          <Button variant="ghost" size="icon-sm" aria-label="Notifications">
            <Bell />
          </Button>
        </Tooltip>
        <Button variant="secondary" size="sm" className="hidden md:inline-flex">
          <UserPlus /> Invite team
        </Button>
        <Button size="sm">
          <Plus /> <span className="hidden sm:inline">New project</span>
        </Button>
        <div className="ml-1.5">{account}</div>
      </div>
    </header>
  );
}
