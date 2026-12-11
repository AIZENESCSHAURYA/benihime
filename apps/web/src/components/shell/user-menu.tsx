import { getCurrentUser } from "@/lib/auth";
import { UserMenuClient } from "./user-menu-client";

/** Reads the session at request time; render inside <Suspense>. */
export async function UserMenu() {
  const user = await getCurrentUser();
  return <UserMenuClient name={user.display_name} email={user.email} />;
}

export function UserMenuFallback() {
  return <span className="size-9 animate-pulse rounded-full bg-blush" aria-hidden />;
}
