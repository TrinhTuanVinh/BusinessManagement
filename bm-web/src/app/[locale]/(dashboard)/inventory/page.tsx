import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/layout/page-header";
import { InventoryTabs } from "@/features/inventory/components/inventory-tabs";

export default async function InventoryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("inventory");
  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} />
      <InventoryTabs />
    </>
  );
}
