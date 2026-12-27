import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/layout/page-header";
import { RolesPanel } from "@/features/roles/components/roles-panel";

export default async function RolesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("roles");
  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} />
      <RolesPanel />
    </>
  );
}
