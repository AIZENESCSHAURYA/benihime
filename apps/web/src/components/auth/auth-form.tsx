"use client";

import { ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import type { Route } from "next";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

const LoginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

const SignupSchema = z.object({
  display_name: z.string().trim().min(1, "Tell us what to call you").max(80),
  email: z.email("Enter a valid email address"),
  password: z.string().min(10, "Use at least 10 characters"),
});

type Mode = "login" | "signup";
type FieldErrors = Partial<Record<"display_name" | "email" | "password", string>>;

/** Only allow same-site relative redirects after sign-in. */
function safeNext(next: string | null): Route {
  return (next && next.startsWith("/") && !next.startsWith("//") ? next : "/") as Route;
}

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(
    params.has("expired") ? "Your session ended. Please sign in again." : null,
  );
  const [pending, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const parsed = (mode === "login" ? LoginSchema : SignupSchema).safeParse(data);
    if (!parsed.success) {
      const fieldErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FieldErrors;
        fieldErrors[key] ??= issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setFormError(null);

    startTransition(async () => {
      try {
        const res = await fetch(`/api/auth/${mode}`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(parsed.data),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          const detail = typeof body?.detail === "string" ? body.detail : null;
          setFormError(
            detail ?? (res.status >= 500 ? "Benihime's server isn't reachable right now." : "Please check your details."),
          );
          return;
        }
        // The destination reads the session at request time, so no refresh is needed.
        router.replace(safeNext(params.get("next")));
      } catch {
        setFormError("Benihime's server isn't reachable right now.");
      }
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {mode === "signup" && (
        <Field label="Display name" name="display_name" autoComplete="name" error={errors.display_name} />
      )}
      <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete={mode === "login" ? "current-password" : "new-password"}
        error={errors.password}
        hint={mode === "signup" ? "At least 10 characters." : undefined}
      />

      {formError && (
        <p role="alert" className="rounded-md bg-crimson/8 px-3.5 py-2.5 text-meta font-medium text-crimson">
          {formError}
        </p>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : null}
        {mode === "login" ? "Sign in" : "Create account"}
        {!pending && <ArrowRight />}
      </Button>

      <p className="text-center text-meta text-muted">
        {mode === "login" ? (
          <>
            New to Benihime?{" "}
            <Link href="/signup" className="font-semibold text-crimson hover:underline">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-crimson hover:underline">
              Sign in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}

function Field({
  label,
  name,
  error,
  hint,
  ...props
}: { label: string; name: string; error?: string; hint?: string } & React.ComponentProps<"input">) {
  const describedBy = error ? `${name}-error` : hint ? `${name}-hint` : undefined;
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} aria-invalid={!!error} aria-describedby={describedBy} {...props} />
      {error ? (
        <p id={`${name}-error`} className="text-meta font-medium text-crimson">
          {error}
        </p>
      ) : hint ? (
        <p id={`${name}-hint`} className="text-meta text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
