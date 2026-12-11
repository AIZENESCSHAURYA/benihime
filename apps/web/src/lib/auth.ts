import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { z } from "zod";
import { SESSION_COOKIE } from "./session";

const API_ORIGIN = process.env.BENIHIME_API_ORIGIN ?? "http://localhost:8000";

export const UserSchema = z.object({
  id: z.string(),
  email: z.string(),
  display_name: z.string(),
  created_at: z.string(),
});
export type User = z.infer<typeof UserSchema>;

/**
 * Data access layer for the signed-in user. The API is the source of truth: it checks the
 * session server-side. Deduplicated per request with React cache(). Must be called inside a
 * <Suspense> boundary because it reads cookies (Cache Components).
 */
export const getCurrentUser = cache(async (): Promise<User> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) redirect("/login");

  const res = await fetch(`${API_ORIGIN}/auth/me`, {
    headers: { cookie: `${SESSION_COOKIE}=${token}` },
    cache: "no-store",
  });
  if (res.status === 401) redirect("/login?expired=1");
  if (!res.ok) throw new Error(`Could not load your account (API ${res.status})`);
  return UserSchema.parse(await res.json());
});
