import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/layout/page-header";
import { OrganizationTabs } from "@/features/organization/components/organization-tabs";

export default async function OrganizationPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("organization");
  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} />
      <OrganizationTabs />
    </>
  );
}
