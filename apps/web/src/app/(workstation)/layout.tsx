import { Sidebar } from "@/components/shell/sidebar";
import { Suspense } from "react";
import { Topbar } from "@/components/shell/topbar";
import { UserMenu, UserMenuFallback } from "@/components/shell/user-menu";

export default function WorkstationLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-obsidian px-3 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          account={
            <Suspense fallback={<UserMenuFallback />}>
              <UserMenu />
            </Suspense>
          }
        />
        <main id="main" className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
