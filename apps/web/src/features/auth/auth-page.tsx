"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { AuthForm, type AuthMode } from "./auth-form";

export function AuthPage({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const isLogin = mode === "login";

  // Waits for the session itself: the calendar sends logged-out people back.
  useEffect(() => {
    if (session) router.replace("/");
  }, [session, router]);

  return (
    <main className="mx-auto w-full max-w-sm px-4 py-16">
      <p className="mb-8 text-lg font-semibold text-accent">Planner</p>
      <h1 className="mb-6 text-2xl font-semibold">
        {isLogin ? "Log in" : "Create your account"}
      </h1>
      <AuthForm mode={mode} />
      <p className="mt-6 text-sm text-muted">
        {isLogin ? "New here? " : "Already have an account? "}
        <Link
          href={isLogin ? "/signup" : "/login"}
          className="font-medium text-accent underline"
        >
          {isLogin ? "Create an account" : "Log in"}
        </Link>
      </p>
    </main>
  );
}
