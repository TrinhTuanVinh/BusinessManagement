import { z } from "zod";
import type { TFn } from "@/lib/validation";

export const salesOrderSchema = (t: TFn) =>
  z.object({
    customerId: z.number({ error: t("selectRequired") }).int().positive(t("selectRequired")),
    items: z
      .array(
        z.object({
          productId: z.number({ error: t("selectRequired") }).int().positive(t("selectRequired")),
          quantity: z.number({ error: t("required") }).int(t("integer")).gt(0, t("greaterThanZero")),
        }),
      )
      .min(1, t("atLeastOneItem")),
  });
export type SalesOrderValues = z.infer<ReturnType<typeof salesOrderSchema>>;
