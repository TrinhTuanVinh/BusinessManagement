"use client";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";

const VARIANTS: Record<string, "default" | "success" | "warning" | "destructive" | "primary"> = {
  pending: "warning",
  unpaid: "warning",
  partial: "primary",
  paid: "success",
  completed: "success",
  cancelled: "destructive",
};

export function StatusBadge({ status }: { status: string }) {
  const t = useTranslations("status");
  return <Badge variant={VARIANTS[status] ?? "default"}>{t.has(status) ? t(status) : status}</Badge>;
}
