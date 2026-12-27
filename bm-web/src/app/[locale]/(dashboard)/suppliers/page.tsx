import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/layout/page-header";
import { SuppliersTable } from "@/features/suppliers/components/suppliers-table";

export default async function SuppliersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("suppliers");
  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} />
      <SuppliersTable />
    </>
  );
}
