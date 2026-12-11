import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata = { title: "Create account" };

export default function SignupPage() {
  return (
    <div className="animate-rise space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-page-title">Welcome aboard.</h1>
        <p className="text-muted">Create your account to start creating.</p>
      </div>
      <Suspense>
        <AuthForm mode="signup" />
      </Suspense>
    </div>
  );
}
