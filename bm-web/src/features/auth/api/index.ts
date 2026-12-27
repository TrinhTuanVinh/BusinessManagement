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
export const register = ({ name, email, password }: RegisterValues) =>
  post("/api/auth/register", { name, email, password });
export const logout = () => post("/api/auth/logout");

/** Vào hệ thống bằng dữ liệu mẫu (chỉ khi NEXT_PUBLIC_DEMO_MODE=true). */
export const loginDemo = () => post("/api/auth/demo");
