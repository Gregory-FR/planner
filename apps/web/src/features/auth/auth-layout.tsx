import type { ReactNode } from "react";

export function AuthLayout({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-sm px-4 py-16">
      <p className="mb-8 text-lg font-semibold text-accent">Planner</p>
      <h1 className="mb-6 text-2xl font-semibold">{title}</h1>
      {children}
    </main>
  );
}
