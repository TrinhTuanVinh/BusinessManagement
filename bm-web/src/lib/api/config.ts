export const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:8080";
export const TOKEN_COOKIE = "bm_token";
// Go API cấp JWT sống 15 phút và chưa có refresh token.
export const TOKEN_MAX_AGE = 15 * 60;
