import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/layout/page-header";
import { OrdersTable } from "@/features/sales-orders/components/orders-table";

export default async function SalesOrdersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("orders");
  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} />
      <OrdersTable />
    </>
  );
}
