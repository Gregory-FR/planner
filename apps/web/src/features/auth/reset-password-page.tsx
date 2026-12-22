"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { use, useState } from "react";
import { Button } from "@/components/button";
import { ErrorMessage } from "@/components/error-message";
import { Field } from "@/components/field";
import { authClient } from "@/lib/auth-client";
import { AuthLayout } from "./auth-layout";

class ExpiredLinkError extends Error {
  constructor() {
    super("This link has expired or was already used.");
  }
}

async function resetPassword(token: string, newPassword: string) {
  const { error } = await authClient.resetPassword({ token, newPassword });
  if (error?.code === "INVALID_TOKEN") throw new ExpiredLinkError();
  if (error) {
    throw new Error(error.message ?? "Something went wrong. Please try again.");
  }
  // The reset ended every session, so forget the one this browser may have.
  await authClient.signOut();
}

export function ResetPasswordPage({ token }: { token: Promise<string> }) {
  const secret = use(token);
  const client = useQueryClient();
  const [password, setPassword] = useState("");
  const reset = useMutation({
    mutationFn: () => resetPassword(secret, password),
    onSuccess: () => client.clear(),
  });

  if (reset.isSuccess) {
    return (
      <AuthLayout title="Password changed">
        <p className="mb-4">You can now log in with your new password.</p>
        <Link href="/login" className="font-medium text-accent underline">
          Log in
        </Link>
      </AuthLayout>
    );
  }
  return (
    <AuthLayout title="Choose a new password">
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          reset.mutate();
        }}
      >
        <Field
          label="New password (at least 8 characters)"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={128}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <ErrorMessage error={reset.error} />
        {reset.error instanceof ExpiredLinkError && (
          <p className="text-sm">
            <Link
              href="/forgot-password"
              className="font-medium text-accent underline"
            >
              Get a new link
            </Link>
          </p>
        )}
        <Button type="submit" className="w-full" disabled={reset.isPending}>
          Save password
        </Button>
      </form>
    </AuthLayout>
  );
}
