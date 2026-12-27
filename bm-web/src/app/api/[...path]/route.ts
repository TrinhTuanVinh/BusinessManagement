import { NextRequest, NextResponse } from "next/server";
import { API_BASE_URL, TOKEN_COOKIE } from "@/lib/api/config";
import { isDemoToken } from "@/lib/api/demo";
import { mockRequest } from "@/lib/mock/handler";

async function handler(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  const token = req.cookies.get(TOKEN_COOKIE)?.value;
  if (!token) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const url = `${API_BASE_URL}/api/${path.join("/")}${req.nextUrl.search}`;
  const hasBody = !["GET", "HEAD", "DELETE"].includes(req.method);
  console.log("Path:", path);
  console.log("Upstream:", url);
  // Chế độ demo: trả dữ liệu giả lập thay vì gọi Go API
  if (isDemoToken(token)) {
    const raw = hasBody ? await req.text() : "";
    const { status, data } = mockRequest(req.method, `/api/${path.join("/")}`, raw ? JSON.parse(raw) : undefined);
    return NextResponse.json(data, { status });
  }

  let upstream: Response;
  try {
    upstream = await fetch(url, {
      method: req.method,
      cache: "no-store",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: hasBody ? await req.text() : undefined,
    });
  } catch {
    return NextResponse.json({ error: "cannot reach API server" }, { status: 502 });
  }

  const res = new NextResponse(upstream.status === 204 ? null : await upstream.text(), {
    status: upstream.status,
    headers: { "Content-Type": upstream.headers.get("Content-Type") ?? "application/json" },
  });
  // Token hết hạn / không hợp lệ -> xoá cookie
  if (upstream.status === 401) res.cookies.delete(TOKEN_COOKIE);
  return res;
}

export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE };
