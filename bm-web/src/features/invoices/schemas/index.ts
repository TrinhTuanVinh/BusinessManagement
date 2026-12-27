import { z } from "zod";
import type { TFn } from "@/lib/validation";
import { PAYMENT_METHODS } from "../types";

export const paymentSchema = (t: TFn, remaining: number) =>
  z.object({
    amount: z
      .number({ error: t("required") })
      .gt(0, t("greaterThanZero"))
      .refine((v) => v <= remaining, { message: t("maxValue", { max: remaining }) }),
    method: z.enum(PAYMENT_METHODS, { error: t("selectRequired") }),
  });
export type PaymentValues = z.infer<ReturnType<typeof paymentSchema>>;

export const invoiceLookupSchema = (t: TFn) =>
  z.object({ id: z.number({ error: t("required") }).int().positive(t("greaterThanZero")) });
export type InvoiceLookupValues = z.infer<ReturnType<typeof invoiceLookupSchema>>;

export const createInvoiceSchema = (t: TFn) =>
  z.object({ sales_order_id: z.number({ error: t("required") }).int().positive(t("greaterThanZero")) });
export type CreateInvoiceValues = z.infer<ReturnType<typeof createInvoiceSchema>>;
