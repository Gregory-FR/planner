"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/button";
import { useDetectTimeZone } from "@/features/family/household-queries";
import { authClient } from "@/lib/auth-client";

const PAGES = [
  { href: "/", label: "Calendar" },
  { href: "/meals", label: "Meals" },
  { href: "/shopping-list", label: "Shopping list" },
  { href: "/family", label: "Family" },
];

/** Shows pages only to people who are logged in. */
export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: session, isPending, error, refetch } = authClient.useSession();
  const isLoggedOut = !isPending && !error && !session;

  useEffect(() => {
    if (isLoggedOut) router.replace("/login");
  }, [isLoggedOut, router]);

  if (error) {
    return (
      <main className="grid place-items-center gap-4 p-16">
        <p>Can’t reach the planner right now.</p>
        <Button onClick={() => void refetch()}>Try again</Button>
      </main>
    );
  }
  if (!session) return <p className="p-16 text-center text-muted">Loading…</p>;
  return <LoggedInShell>{children}</LoggedInShell>;
}

function LoggedInShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const client = useQueryClient();
  useDetectTimeZone();

  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-4 py-2">
          <span className="text-lg font-semibold text-accent">Planner</span>
          <nav className="order-last -mx-2 flex w-[calc(100%+1rem)] overflow-x-auto sm:order-none sm:mx-0 sm:w-auto">
            {PAGES.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="flex min-h-11 items-center whitespace-nowrap px-2 text-muted hover:text-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink sm:px-3"
              >
                {label}
              </Link>
            ))}
          </nav>
          <Button
            variant="quiet"
            className="ml-auto"
            onClick={() => void authClient.signOut().then(() => client.clear())}
          >
            Log out
          </Button>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-3 py-6 sm:px-4">
        {children}
      </main>
    </>
  );
}
