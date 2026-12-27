import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { OrderDetail } from "@/features/sales-orders/components/order-detail";

export default async function SalesOrderPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) notFound();
  return <OrderDetail id={n} />;
}
