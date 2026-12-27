import { cookies } from "next/headers";
import { connection } from "next/server";
import { setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { TOKEN_COOKIE } from "@/lib/api/config";
import { isDemoToken } from "@/lib/api/demo";
import { ApiError } from "@/lib/api/errors";
import { serverFetch } from "@/lib/api/server";
import type { User } from "@/features/auth/types";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  await connection(); 
  const { locale } = await params;
  setRequestLocale(locale);

  const demo = isDemoToken((await cookies()).get(TOKEN_COOKIE)?.value);
  let user: User | null = null;
  try {
    // Server-side fetch: xác thực token và lấy thông tin người dùng
    user = await serverFetch<User>("/me");
  } catch (e) {
    if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
      redirect({ href: "/login?expired=1", locale });
    }
    // Lỗi khác (API sập...): vẫn render shell, từng trang tự hiển thị lỗi
  }

  return <AppShell user={user} demo={demo}>{children}</AppShell>;
}
