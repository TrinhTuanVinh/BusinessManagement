"use client";
import { useLocale, useTranslations } from "next-intl";
import { AlertTriangle, Bell, CheckCheck, CircleDollarSign, FileText, PackageCheck, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/layout/error-state";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import { useMarkAllRead, useMarkRead, useNotifications } from "../hooks";

const ICONS: Record<string, LucideIcon> = {
  order_created: FileText,
  low_stock: AlertTriangle,
  payment_received: CircleDollarSign,
  goods_received: PackageCheck,
};

export function NotificationsList() {
  const t = useTranslations("notifications");
  const locale = useLocale();
  const { data = [], isLoading, error, refetch } = useNotifications();
  const markRead = useMarkRead();
  const markAll = useMarkAllRead();
  const unread = data.filter((n) => !n.read).length;

  if (error) return <ErrorState error={error} onRetry={() => refetch()} notImplementedOn404 />;
  if (isLoading) return <Skeleton className="h-48 w-full" />;

  return (
    <div className="rounded-lg border bg-card">
      <div className="flex items-center justify-between border-b p-3">
        <p className="text-sm text-muted-foreground">{t("unread", { count: unread })}</p>
        <Button variant="outline" size="sm" disabled={unread === 0 || markAll.isPending} onClick={() => markAll.mutate()}>
          <CheckCheck />
          {t("markAll")}
        </Button>
      </div>
      {data.length === 0 ? (
        <p className="p-10 text-center text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <ul className="divide-y">
          {data.map((n) => {
            const Icon = ICONS[n.type] ?? Bell;
            return (
              <li key={n.id} className={cn("flex items-start gap-3 p-4", !n.read && "bg-accent/40")}>
                <span className={cn("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md", n.type === "low_stock" ? "bg-warning-soft text-warning" : "bg-accent text-primary")}>
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className={cn("text-sm", !n.read && "font-semibold")}>{t.has(`types.${n.type}`) ? t(`types.${n.type}`, n.params) : n.type}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(n.createdAt, locale)}</p>
                </div>
                {!n.read && (
                  <Button variant="ghost" size="sm" disabled={markRead.isPending} onClick={() => markRead.mutate(n.id)}>
                    {t("markRead")}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
