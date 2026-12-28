import { toApiError } from "@/lib/api/errors";
import type { LoginValues, RegisterValues } from "../schemas";

// Các route này nằm ở /api/auth/* (Next Route Handlers) để set/xoá cookie httpOnly.
async function post(url: string, body?: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw await toApiError(res);
  return res.json().catch(() => ({}));
}

export const login = (v: LoginValues) => post("/api/auth/login", v);
export const register = ({ email, password }: RegisterValues) =>
  post("/api/auth/register", { email, password });
export const logout = () => post("/api/auth/logout");

