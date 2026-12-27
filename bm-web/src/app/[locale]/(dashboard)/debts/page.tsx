import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/layout/page-header";
import { DebtsTabs } from "@/features/debts/components/debts-tabs";

export default async function DebtsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("debts");
  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} />
      <DebtsTabs />
    </>
  );
}
