import { z } from "zod";
import type { TFn } from "@/lib/validation";

export const purchaseOrderSchema = (t: TFn) =>
  z.object({
    supplierId: z.number({ error: t("selectRequired") }).int().positive(t("selectRequired")),
    warehouseId: z.number({ error: t("selectRequired") }).int().positive(t("selectRequired")),
    items: z
      .array(
        z.object({
          productId: z.number({ error: t("selectRequired") }).int().positive(t("selectRequired")),
          quantity: z.number({ error: t("required") }).int(t("integer")).gt(0, t("greaterThanZero")),
          unitCost: z.number({ error: t("required") }).gt(0, t("greaterThanZero")),
        }),
      )
      .min(1, t("atLeastOneItem")),
  });
export type PurchaseOrderValues = z.infer<ReturnType<typeof purchaseOrderSchema>>;
