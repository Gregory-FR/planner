"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/button";
import { ErrorMessage } from "@/components/error-message";
import { Field } from "@/components/field";
import { authClient } from "@/lib/auth-client";

export type AuthMode = "login" | "signup";

interface Credentials {
  name: string;
  email: string;
  password: string;
}

async function authenticate(mode: AuthMode, values: Credentials) {
  const { error } =
    mode === "login"
      ? await authClient.signIn.email({
          email: values.email,
          password: values.password,
        })
      : await authClient.signUp.email(values);
  if (error) {
    throw new Error(error.message ?? "Something went wrong. Please try again.");
  }
}

export function AuthForm({
  mode,
  defaultEmail = "",
}: {
  mode: AuthMode;
  defaultEmail?: string;
}) {
  const client = useQueryClient();
  const [values, setValues] = useState<Credentials>({
    name: "",
    email: defaultEmail,
    password: "",
  });
  const submit = useMutation({
    mutationFn: () => authenticate(mode, values),
    // Never show one person data that was loaded for another.
    onSuccess: () => client.clear(),
  });
  const set = (key: keyof Credentials) => (event: { target: { value: string } }) =>
    setValues((current) => ({ ...current, [key]: event.target.value }));
  const isLogin = mode === "login";

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        submit.mutate();
      }}
    >
      {!isLogin && (
        <Field
          label="Your name"
          name="name"
          autoComplete="name"
          required
          maxLength={80}
          value={values.name}
          onChange={set("name")}
        />
      )}
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        value={values.email}
        onChange={set("email")}
      />
      <Field
        label={isLogin ? "Password" : "Password (at least 8 characters)"}
        name="password"
        type="password"
        autoComplete={isLogin ? "current-password" : "new-password"}
        required
        minLength={isLogin ? undefined : 8}
        maxLength={128}
        value={values.password}
        onChange={set("password")}
      />
      <ErrorMessage error={submit.error} />
      <Button type="submit" className="w-full" disabled={submit.isPending}>
        {isLogin ? "Log in" : "Create account"}
      </Button>
    </form>
  );
}
