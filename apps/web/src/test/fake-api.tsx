import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { vi } from "vitest";

export interface RecordedRequest {
  route: string;
  body: unknown;
}

/** Answers fetch from a table of "METHOD /path" and records what was sent. */
export function fakeApi(
  routes: Record<string, (body: never) => unknown>,
): RecordedRequest[] {
  const requests: RecordedRequest[] = [];
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const route = `${init?.method ?? "GET"} ${url.split("?")[0]}`;
    const body = init?.body ? JSON.parse(init.body as string) : undefined;
    requests.push({ route, body });
    const handler = routes[route];
    if (!handler) return Response.json({ message: route }, { status: 404 });
    return Response.json(handler(body as never) ?? null);
  });
  return requests;
}

export function renderWithQueries(ui: ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(ui, {
    wrapper: ({ children }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
}
