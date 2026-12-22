"use client";

import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/button";
import { ErrorMessage } from "@/components/error-message";
import { Field } from "@/components/field";
import { authClient } from "@/lib/auth-client";
import { AuthLayout } from "./auth-layout";

async function requestLink(email: string): Promise<void> {
  const { error } = await authClient.requestPasswordReset({ email });
  if (error) {
    throw new Error(
      error.code === "RESET_PASSWORD_DISABLED"
        ? "Email is not set up yet, so links can’t be sent."
        : (error.message ?? "Something went wrong. Please try again."),
    );
  }
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const request = useMutation({ mutationFn: requestLink });

  return (
    <AuthLayout title="Reset your password">
      {request.isSuccess ? (
        <p role="status">
          If {request.variables} has an account, a link to choose a new
          password is on its way. It works for one hour.
        </p>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            request.mutate(email);
          }}
        >
          <Field
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <ErrorMessage error={request.error} />
          <Button
            type="submit"
            className="w-full"
            disabled={request.isPending}
          >
            Send link
          </Button>
        </form>
      )}
      <p className="mt-6 text-sm">
        <Link href="/login" className="font-medium text-accent underline">
          Back to log in
        </Link>
      </p>
    </AuthLayout>
  );
}
