import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/layout/page-header";
import { PurchaseOrdersTable } from "@/features/purchase-orders/components/purchase-orders-table";

export default async function PurchaseOrdersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("purchase");
  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} />
      <PurchaseOrdersTable />
    </>
  );
}
