import { z } from "zod";
import type { TFn } from "@/lib/validation";
import { PAYMENT_METHODS } from "@/features/invoices/types";

/** Tiền mặt: số tiền khách đưa phải >= tổng. Chuyển khoản/thẻ: không cần nhập. */
export const posPaymentSchema = (t: TFn, total: number, minLabel: string) =>
  z
    .object({
      method: z.enum(PAYMENT_METHODS, { error: t("selectRequired") }),
      received: z.number().or(z.nan()),
    })
    .superRefine((v, ctx) => {
      if (v.method === "cash" && !(v.received >= total)) {
        ctx.addIssue({ code: "custom", path: ["received"], message: t("minValue", { min: minLabel }) });
      }
    });
export type PosPaymentValues = z.infer<ReturnType<typeof posPaymentSchema>>;
