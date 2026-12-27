"use client";
import { AlertTriangle, PlugZap, ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/errors";

/** Hiển thị lỗi khi tải dữ liệu; 403 -> thông báo thiếu quyền (RBAC). */
export function ErrorState({
  error,
  onRetry,
  notImplementedOn404 = false,
}: {
  error: unknown;
  onRetry?: () => void;
  /** Dùng cho feature có API chưa được backend hỗ trợ: 404 -> báo "chưa có endpoint". */
  notImplementedOn404?: boolean;
}) {
  const t = useTranslations("errors");
  const forbidden = error instanceof ApiError && error.status === 403;
  const notImpl = notImplementedOn404 && error instanceof ApiError && error.status === 404;
  if (notImpl)
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed bg-card p-10 text-center">
        <PlugZap className="size-8 text-muted-foreground" />
        <div>
          <p className="font-medium">{t("notImplementedTitle")}</p>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">{t("notImplementedDesc")}</p>
        </div>
      </div>
    );
  const Icon = forbidden ? ShieldAlert : AlertTriangle;
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed bg-card p-10 text-center">
      <Icon className="size-8 text-warning" />
      <div>
        <p className="font-medium">{forbidden ? t("forbiddenTitle") : t("loadFailed")}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {forbidden ? t("forbiddenDesc") : error instanceof Error ? error.message : ""}
        </p>
      </div>
      {!forbidden && onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          {t("retry")}
        </Button>
      )}
    </div>
  );
}
