import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { PosScreen } from "@/features/pos/components/pos-screen";

export default async function PosOrderPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) notFound();
  return <PosScreen orderId={n} />;
}
