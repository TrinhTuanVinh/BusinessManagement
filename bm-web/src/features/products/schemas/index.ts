import { z } from "zod";
import type { TFn } from "@/lib/validation";

export const productSchema = (t: TFn) =>
  z.object({
    name: z.string().trim().min(1, t("required")),
    category: z.string().trim().min(1, t("required")),
    price: z.number({ error: t("required") }).gte(0, t("nonNegative")),
    stock: z.number({ error: t("required") }).int(t("integer")).gte(0, t("nonNegative")),
  });
export type ProductValues = z.infer<ReturnType<typeof productSchema>>;
