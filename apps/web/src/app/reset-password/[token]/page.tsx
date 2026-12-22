import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordPage } from "@/features/auth/reset-password-page";

// The address holds a secret, so never pass it on to other sites.
export const metadata: Metadata = { referrer: "no-referrer" };

export default function Page({ params }: PageProps<"/reset-password/[token]">) {
  return (
    <Suspense>
      <ResetPasswordPage token={params.then(({ token }) => token)} />
    </Suspense>
  );
}
