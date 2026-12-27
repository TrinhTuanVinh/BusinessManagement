import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/layout/page-header";
import { CustomersTable } from "@/features/customers/components/customers-table";

export default async function CustomersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("customers");
  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} />
      <CustomersTable />
    </>
  );
}
