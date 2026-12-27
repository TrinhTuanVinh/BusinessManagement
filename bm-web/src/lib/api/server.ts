import "server-only";
import { cookies } from "next/headers";
import { API_BASE_URL, TOKEN_COOKIE } from "./config";
import { ApiError, toApiError } from "./errors";
import { isDemoToken } from "./demo";
import { mockRequest } from "../mock/handler";

/** Gọi Go API từ Server Component / Route Handler, tự gắn Bearer token từ cookie httpOnly. */
export async function serverFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (isDemoToken(token)) {
    const body = typeof init.body === "string" ? JSON.parse(init.body) : undefined;
    const { status, data } = mockRequest(init.method ?? "GET", path, body);
    if (status >= 400) throw new ApiError(status, (data as { error: string }).error);
    return data as T;
  }
  const method = (init.method ?? "GET").toUpperCase();
  const startedAt = performance.now();
  const res = await fetch(`${API_BASE_URL}/api${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });

  const duration = Math.round(performance.now() - startedAt);

  console.info(
    `[SERVER-API] ${method} ${path} -> ${res.status} (${duration}ms)`
  );

  if (!res.ok) throw await toApiError(res);
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
