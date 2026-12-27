import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/layout/page-header";
import { ProductsTable } from "@/features/products/components/products-table";

export default async function ProductsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("products");
  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} />
      <ProductsTable />
    </>
  );
}
