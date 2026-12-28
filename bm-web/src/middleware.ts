import createIntlMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";
import { TOKEN_COOKIE } from "./lib/api/config";

const intl = createIntlMiddleware(routing);
const AUTH_PAGES = ["/login", "/register"];

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // Tách locale: /vi/products -> locale=vi, rest=/products
  const match = pathname.match(/^\/(vi|en)(\/.*)?$/);
  const locale = match?.[1];
  const rest = match?.[2] ?? "/";
  const hasToken = req.cookies.has(TOKEN_COOKIE);

  if (locale) {
    const isAuthPage = AUTH_PAGES.some((p) => rest === p);
    if (!hasToken && !isAuthPage) {
      return NextResponse.redirect(new URL(`/${locale}/login`, req.url));
    }
    if (hasToken && isAuthPage && !req.nextUrl.searchParams.has("expired")) {
      return NextResponse.redirect(new URL(`/${locale}`, req.url));
    }
  }
  return intl(req);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
