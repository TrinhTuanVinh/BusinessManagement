import { setRequestLocale } from "next-intl/server";
import { OrderDetail } from "@/features/sales-orders/components/order-detail";

export default async function SalesOrderPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return <OrderDetail id={id} />;
}
