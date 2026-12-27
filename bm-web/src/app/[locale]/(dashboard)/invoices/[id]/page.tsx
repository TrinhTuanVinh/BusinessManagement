import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { InvoiceDetail } from "@/features/invoices/components/invoice-detail";

export default async function InvoicePage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) notFound();
  return <InvoiceDetail id={n} />;
}
