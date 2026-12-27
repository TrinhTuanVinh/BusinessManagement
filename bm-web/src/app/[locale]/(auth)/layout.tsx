import { Store } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";

export default async function AuthLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("app");
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_28rem]">
      <section className="hidden flex-col justify-between bg-sidebar p-10 text-white lg:flex">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-md bg-white/10">
            <Store className="size-5" />
          </span>
          <span className="text-lg font-semibold">{t("name")}</span>
        </div>
        <div className="max-w-md">
          <p className="text-3xl font-semibold leading-tight">{t("tagline")}</p>
          <p className="mt-3 text-sm text-sidebar-foreground">{t("taglineDesc")}</p>
        </div>
        <p className="text-xs text-sidebar-foreground/70">© {new Date().getFullYear()} {t("name")}</p>
      </section>
      <section className="relative flex items-center justify-center p-6">
        <div className="absolute right-4 top-4">
          <LocaleSwitcher />
        </div>
        <div className="w-full max-w-sm">{children}</div>
      </section>
    </div>
  );
}
