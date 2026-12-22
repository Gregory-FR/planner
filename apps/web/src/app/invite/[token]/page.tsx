import { Suspense } from "react";
import { InvitationPage } from "@/features/family/invitation-page";

export default function Page({ params }: PageProps<"/invite/[token]">) {
  return (
    <main className="mx-auto w-full max-w-sm px-4 py-16">
      <p className="mb-8 text-lg font-semibold text-accent">Planner</p>
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <InvitationPage token={params.then(({ token }) => token)} />
      </Suspense>
    </main>
  );
}
