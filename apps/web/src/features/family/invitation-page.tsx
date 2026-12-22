"use client";

import type { InvitationDetails } from "@planner/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { Button } from "@/components/button";
import { ErrorMessage } from "@/components/error-message";
import { AuthForm, type AuthMode } from "@/features/auth/auth-form";
import { api } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";

export function InvitationPage({ token }: { token: Promise<string> }) {
  const secret = use(token);
  const session = authClient.useSession();
  const invitation = useQuery({
    queryKey: ["invitation", secret],
    queryFn: () => api<InvitationDetails>("GET", `/invitations/${secret}`),
    retry: false,
    // Accepting uses it up, so asking again would only show an error.
    staleTime: Infinity,
  });

  if (invitation.error) return <ErrorMessage error={invitation.error} />;
  if (!invitation.data || session.isPending) {
    return <p className="text-muted">Loading…</p>;
  }
  return (
    <>
      <h1 className="mb-2 text-2xl font-semibold">
        Join {invitation.data.invitedBy}’s meal calendar
      </h1>
      {session.data ? (
        <Accept secret={secret} email={session.data.user.email} />
      ) : (
        <Identify email={invitation.data.email} />
      )}
    </>
  );
}

function Accept({ secret, email }: { secret: string; email: string }) {
  const router = useRouter();
  const client = useQueryClient();
  const accept = useMutation({
    mutationFn: () => api("POST", `/invitations/${secret}/accept`),
    onSuccess: () => {
      client.clear();
      router.replace("/");
    },
  });
  return (
    <div className="space-y-4">
      <p className="text-muted">
        You are logged in as {email}. If your own calendar is only yours, your
        meals come along with you.
      </p>
      <ErrorMessage error={accept.error} />
      <Button disabled={accept.isPending} onClick={() => accept.mutate()}>
        Join the calendar
      </Button>
    </div>
  );
}

function Identify({ email }: { email: string }) {
  const [mode, setMode] = useState<AuthMode>("signup");
  const isLogin = mode === "login";
  return (
    <div className="space-y-4">
      <p className="text-muted">
        {isLogin ? "Log in" : "Create an account"} to continue.
      </p>
      <AuthForm mode={mode} defaultEmail={email} />
      <Button
        variant="quiet"
        onClick={() => setMode(isLogin ? "signup" : "login")}
      >
        {isLogin ? "I need an account" : "I already have an account"}
      </Button>
    </div>
  );
}
