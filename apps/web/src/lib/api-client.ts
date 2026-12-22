export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export async function api<T = void>(
  method: Method,
  path: string,
  body?: unknown,
): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  if (!response.ok) throw new ApiError(response.status, messageFrom(text));
  return (text ? JSON.parse(text) : undefined) as T;
}

function messageFrom(text: string): string {
  try {
    const { message } = JSON.parse(text) as { message?: string | string[] };
    if (message) return [message].flat().join(". ");
  } catch {
    // Not JSON, for example when the API is down.
  }
  return "Something went wrong. Please try again.";
}
