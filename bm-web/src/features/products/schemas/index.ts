import { z } from "zod";
import type { TFn } from "@/lib/validation";

export const productSchema = (t: TFn) =>
  z.object({
    name: z.string().trim().min(1, t("required")),
    sku: z.string().trim().min(1, t("required")),
    price: z.number({ error: t("required") }).gt(0, t("greaterThanZero")),
    stock_qty: z.number({ error: t("required") }).int(t("integer")).gte(0, t("nonNegative")),
  });
export type ProductValues = z.infer<ReturnType<typeof productSchema>>;

export const qtySchema = (t: TFn, max?: number) =>
  z.object({
    qty: z
      .number({ error: t("required") })
      .int(t("integer"))
      .gt(0, t("greaterThanZero"))
      .refine((v) => max === undefined || v <= max, { message: t("maxValue", { max: max ?? 0 }) }),
  });
export type QtyValues = z.infer<ReturnType<typeof qtySchema>>;
