import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/layout/page-header";
import { ReportsOverview } from "@/features/reports/components/reports-overview";

export default async function ReportsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("reports");
  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} />
      <ReportsOverview />
    </>
  );
}
