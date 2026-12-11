"use client";

import { PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect } from "react";
import type { Route } from "next";
import { Tooltip } from "@/components/ui/tooltip";
import { FOOTER_LINKS, NAV_GROUPS, type NavItem } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { useUI } from "@/stores/ui";
import { Brand } from "./brand";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({ item, collapsed, active }: { item: NavItem; collapsed: boolean; active: boolean }) {
  const Icon = item.icon;
  const link = (
    <Link
      href={item.href as Route}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex h-9 items-center gap-3 rounded-md px-2.5 text-control font-medium text-slate transition-colors",
        "hover:bg-blush/50 hover:text-ink",
        // Selected: blush background, sakura inset outline, crimson icon (§68).
        active && "bg-blush/70 text-ink ring-1 ring-sakura/70 ring-inset",
        collapsed && "justify-center px-0",
      )}
    >
      {item.kanji ? (
        <span
          lang="ja"
          aria-hidden
          className={cn(
            "grid size-5 shrink-0 place-items-center rounded text-[0.8rem] font-bold",
            active ? "text-crimson" : "text-plum/70 group-hover:text-plum",
          )}
        >
          {item.kanji}
        </span>
      ) : (
        Icon && <Icon aria-hidden className={cn("size-[1.1rem] shrink-0", active && "text-crimson")} />
      )}
      {!collapsed && <span className="truncate">{item.label}</span>}
      {!collapsed && !item.ready && (
        <span className="ml-auto text-[0.68rem] font-semibold text-slate/70">Soon</span>
      )}
    </Link>
  );

  return collapsed ? (
    <Tooltip content={item.label} side="right">
      {link}
    </Tooltip>
  ) : (
    link
  );
}

function SidebarBody({ collapsed }: { collapsed: boolean }) {
  const pathname = usePathname();
  const { toggleSidebar, setMobileNav } = useUI();

  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-16 items-center px-4", collapsed ? "justify-center" : "justify-between")}>
        <Brand compact={collapsed} />
        <button
          type="button"
          onClick={() => setMobileNav(false)}
          className="grid size-8 place-items-center rounded-md text-slate hover:bg-blush/60 lg:hidden"
          aria-label="Close navigation"
        >
          <X className="size-4" />
        </button>
      </div>

      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 pb-4">
        {NAV_GROUPS.map((group) => (
          <Fragment key={group.label}>
            {collapsed ? (
              <div className="mx-2 my-3 h-px bg-border" />
            ) : (
              <p className="mt-5 mb-1.5 px-2.5 text-meta font-semibold text-plum/70">{group.label}</p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.href}>
                  <NavLink item={item} collapsed={collapsed} active={isActive(pathname, item.href)} />
                </li>
              ))}
            </ul>
          </Fragment>
        ))}
      </nav>

      <div className="border-t border-border p-3">
        {!collapsed && (
          <ul className="mb-2 flex flex-wrap gap-x-3 gap-y-1 px-2.5 text-meta text-slate">
            {FOOTER_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href as Route} className="hover:text-crimson">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <button
          type="button"
          onClick={toggleSidebar}
          className={cn(
            "hidden h-9 w-full items-center gap-3 rounded-md px-2.5 text-control text-slate hover:bg-blush/50 hover:text-ink lg:flex",
            collapsed && "justify-center px-0",
          )}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen className="size-[1.1rem]" /> : <PanelLeftClose className="size-[1.1rem]" />}
          {!collapsed && "Collapse"}
        </button>
      </div>
    </div>
  );
}

export function Sidebar() {
  const { sidebarCollapsed, mobileNavOpen, setMobileNav } = useUI();
  const pathname = usePathname();

  useEffect(() => {
    void useUI.persist.rehydrate();
  }, []);

  // Close the mobile drawer after navigating.
  useEffect(() => {
    setMobileNav(false);
  }, [pathname, setMobileNav]);

  return (
    <>
      {/* Desktop: persistent, collapsible */}
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 border-r border-border bg-surface transition-[width] duration-300 ease-out-soft lg:block",
          sidebarCollapsed ? "w-[4.5rem]" : "w-64",
        )}
      >
        <SidebarBody collapsed={sidebarCollapsed} />
      </aside>

      {/* Mobile: drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-obsidian/30 backdrop-blur-[2px]"
            onClick={() => setMobileNav(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 animate-rise bg-surface shadow-lift">
            <SidebarBody collapsed={false} />
          </aside>
        </div>
      )}
    </>
  );
}
