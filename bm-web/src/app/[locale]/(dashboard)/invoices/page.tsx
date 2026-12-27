import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/layout/page-header";
import { InvoiceLookup } from "@/features/invoices/components/invoice-lookup";

export default async function InvoicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("invoices");
  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} />
      <InvoiceLookup />
    </>
  );
}
