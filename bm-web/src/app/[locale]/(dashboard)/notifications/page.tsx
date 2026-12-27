import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/layout/page-header";
import { NotificationsList } from "@/features/notifications/components/notifications-list";

export default async function NotificationsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("notifications");
  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} />
      <NotificationsList />
    </>
  );
}
