import { NextResponse } from "next/server";
import { TOKEN_COOKIE } from "@/lib/api/config";
import { DEMO_ENABLED, DEMO_TOKEN } from "@/lib/api/demo";

export async function POST() {
  if (!DEMO_ENABLED) return NextResponse.json({ error: "not found" }, { status: 404 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(TOKEN_COOKIE, DEMO_TOKEN, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 8, // phiên demo không bị hết hạn sau 15 phút
  });
  return res;
}
