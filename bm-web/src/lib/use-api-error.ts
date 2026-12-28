"use client";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { ApiError } from "@/lib/api/errors";

/** Chuyển lỗi từ API thành toast có nội dung đã dịch. */
export function useApiErrorToast() {
  const t = useTranslations("errors");
  return (err: unknown) => {
    if (err instanceof ApiError) {
      if (err.status === 403) return toast.error(t("forbiddenTitle"), { description: t("forbiddenDesc") });
      if (err.status === 502) return toast.error(t("serverDown"));
      return toast.error(err.message);
    }
    toast.error(t("generic"));
  };
}
