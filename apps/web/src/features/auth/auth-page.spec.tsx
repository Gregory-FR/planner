import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { renderWithQueries } from "@/test/fake-api";
import { AuthPage } from "./auth-page";

const { replace, auth } = vi.hoisted(() => ({
  replace: vi.fn(),
  auth: {
    session: null as object | null,
    signIn: vi.fn(async () => ({ error: null as { message: string } | null })),
  },
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("@/lib/auth-client", () => ({
  authClient: {
    useSession: () => ({ data: auth.session }),
    signIn: { email: auth.signIn },
  },
}));
beforeEach(() => {
  replace.mockClear();
  auth.session = null;
});

async function logIn() {
  await userEvent.type(screen.getByLabelText("Email"), "greg@home.test");
  await userEvent.type(screen.getByLabelText("Password"), "correct-horse");
  await userEvent.click(screen.getByRole("button", { name: "Log in" }));
}

it("opens the calendar only once the session has arrived", async () => {
  const { rerender } = renderWithQueries(<AuthPage mode="login" />);
  await logIn();
  // Leaving now would bounce straight back to the login page.
  expect(replace).not.toHaveBeenCalled();
  auth.session = { user: {} };
  rerender(<AuthPage mode="login" />);
  expect(replace).toHaveBeenCalledWith("/");
});

it("says why logging in failed", async () => {
  auth.signIn.mockResolvedValueOnce({ error: { message: "Invalid password" } });
  renderWithQueries(<AuthPage mode="login" />);
  await logIn();
  expect(await screen.findByRole("alert")).toHaveTextContent("Invalid password");
});
