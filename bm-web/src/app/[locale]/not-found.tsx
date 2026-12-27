import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("errors");
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
      <p className="text-5xl font-semibold text-primary">404</p>
      <p className="text-muted-foreground">{t("notFound")}</p>
      <Link href="/" className="text-sm font-medium text-primary hover:underline">
        {t("backHome")}
      </Link>
    </div>
  );
}
