import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="animate-rise space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-page-title">Welcome back.</h1>
        <p className="text-muted">Sign in to your Benihime studio.</p>
      </div>
      {/* useSearchParams reads the request, so it sits behind Suspense. */}
      <Suspense>
        <AuthForm mode="login" />
      </Suspense>
    </div>
  );
}
