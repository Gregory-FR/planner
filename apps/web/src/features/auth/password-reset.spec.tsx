import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { renderWithQueries } from "@/test/fake-api";
import { ForgotPasswordPage } from "./forgot-password-page";
import { ResetPasswordPage } from "./reset-password-page";

const auth = vi.hoisted(() => ({
  requestPasswordReset: vi.fn(async () => ({ error: null })),
  resetPassword: vi.fn(async () => ({
    error: null as { code: string } | null,
  })),
  signOut: vi.fn(async () => ({})),
}));
vi.mock("@/lib/auth-client", () => ({ authClient: auth }));

const renderReset = () =>
  act(async () =>
    renderWithQueries(<ResetPasswordPage token={Promise.resolve("abc")} />),
  );

async function choose(password: string) {
  await userEvent.type(screen.getByLabelText(/^New password/), password);
  await userEvent.click(screen.getByRole("button", { name: "Save password" }));
}

it("asks for a link without saying whether the account exists", async () => {
  renderWithQueries(<ForgotPasswordPage />);
  await userEvent.type(screen.getByLabelText("Email"), "greg@home.test");
  await userEvent.click(screen.getByRole("button", { name: "Send link" }));
  expect(await screen.findByRole("status")).toHaveTextContent(
    /If greg@home.test has an account/,
  );
});

it("saves the new password and offers to log in", async () => {
  await renderReset();
  await choose("new-password");
  expect(await screen.findByRole("link", { name: "Log in" })).toBeVisible();
  expect(auth.resetPassword).toHaveBeenCalledWith({
    token: "abc",
    newPassword: "new-password",
  });
});

it("explains an expired link and offers a new one", async () => {
  auth.resetPassword.mockResolvedValueOnce({ error: { code: "INVALID_TOKEN" } });
  await renderReset();
  await choose("new-password");
  expect(await screen.findByRole("alert")).toHaveTextContent(/expired/);
  expect(screen.getByRole("link", { name: "Get a new link" })).toBeVisible();
});
