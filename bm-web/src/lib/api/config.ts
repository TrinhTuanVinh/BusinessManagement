export const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:8080";
export const TOKEN_COOKIE = "bm_token";
// Mặc định bật Secure ở production; compose local chạy HTTP nên đặt COOKIE_SECURE=false.
export const COOKIE_SECURE = process.env.COOKIE_SECURE
  ? process.env.COOKIE_SECURE === "true"
  : process.env.NODE_ENV === "production";
