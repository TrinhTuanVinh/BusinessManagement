import { NextRequest, NextResponse } from "next/server";
import { API_BASE_URL, TOKEN_COOKIE, TOKEN_MAX_AGE } from "@/lib/api/config";

export async function POST(req: NextRequest) {
  console.log("Upstream URL:", `${API_BASE_URL}/api/auth/login`);
  let upstream: Response;
  try {
    upstream = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: await req.text(),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json({ error: "cannot reach API server" }, { status: 502 });
  }
  const data = await upstream.json().catch(() => ({}));
  if (!upstream.ok) return NextResponse.json(data, { status: upstream.status });

  const res = NextResponse.json({ ok: true });
  res.cookies.set(TOKEN_COOKIE, data.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TOKEN_MAX_AGE,
  });
  return res;
}
