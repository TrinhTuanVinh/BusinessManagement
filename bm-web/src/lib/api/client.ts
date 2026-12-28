import { toApiError } from "./errors";

/**
 * Gọi API từ trình duyệt. Request đi qua Route Handler /api/* của Next,
 * nơi token trong cookie httpOnly được gắn vào header Authorization.
 * (Go API không bật CORS và token không bao giờ lộ ra JavaScript.)
 */
export async function apiClient<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init.headers },
  });
  if (!res.ok) {
    const err = await toApiError(res);
    if (err.status === 401 && typeof window !== "undefined") {
      const locale = window.location.pathname.split("/")[1] || "vi";
      window.location.href = `/${locale}/login?expired=1`;
    }
    throw err;
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  get: <T>(path: string) => apiClient<T>(path),
  post: <T>(path: string, body?: unknown) =>
    apiClient<T>(path, { method: "POST", body: body === undefined ? undefined : JSON.stringify(body) }),
  put: <T>(path: string, body?: unknown) =>
    apiClient<T>(path, { method: "PUT", body: body === undefined ? undefined : JSON.stringify(body) }),
  delete: <T>(path: string) => apiClient<T>(path, { method: "DELETE" }),
};
