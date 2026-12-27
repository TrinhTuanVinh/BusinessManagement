import { format as fmt, parseISO } from "date-fns";
import { vi, enUS } from "date-fns/locale";

const dateLocales = { vi, en: enUS } as const;

/** API trả decimal (shopspring) dạng chuỗi -> số để hiển thị. */
export function toNumber(v: string | number | null | undefined): number {
  if (v === null || v === undefined || v === "") return 0;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

export function formatMoney(v: string | number | null | undefined, locale: string): string {
  return new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(toNumber(v));
}

export function formatNumber(v: number, locale: string): string {
  return new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US").format(v);
}

export function formatDate(iso: string, locale: string, pattern = "dd/MM/yyyy HH:mm"): string {
  try {
    return fmt(parseISO(iso), pattern, { locale: dateLocales[locale as "vi" | "en"] ?? vi });
  } catch {
    return iso;
  }
}
