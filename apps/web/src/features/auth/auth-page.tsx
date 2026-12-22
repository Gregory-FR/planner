"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { AuthForm, type AuthMode } from "./auth-form";
import { AuthLayout } from "./auth-layout";

export function AuthPage({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const isLogin = mode === "login";

  // Waits for the session itself: the calendar sends logged-out people back.
  useEffect(() => {
    if (session) router.replace("/");
  }, [session, router]);

  return (
    <AuthLayout title={isLogin ? "Log in" : "Create your account"}>
      <AuthForm mode={mode} />
      {isLogin && (
        <p className="mt-4 text-sm">
          <Link
            href="/forgot-password"
            className="font-medium text-accent underline"
          >
            Forgot your password?
          </Link>
        </p>
      )}
      <p className="mt-6 text-sm text-muted">
        {isLogin ? "New here? " : "Already have an account? "}
        <Link
          href={isLogin ? "/signup" : "/login"}
          className="font-medium text-accent underline"
        >
          {isLogin ? "Create an account" : "Log in"}
        </Link>
      </p>
    </AuthLayout>
  );
}
