import { z } from "zod";
import type { TFn } from "@/lib/validation";

export const supplierSchema = (t: TFn) =>
  z.object({
    name: z.string().trim().min(1, t("required")),
    phone: z.string().trim().min(1, t("required")).regex(/^[0-9+()\-\s.]{8,20}$/, t("phone")),
    email: z.string().trim().min(1, t("required")).email(t("email")),
    address: z.string().trim(),
    taxCode: z.string().trim().regex(/^(\d{10}|\d{13}|\d{10}-\d{3})?$/, t("taxCode")),
  });
export type SupplierValues = z.infer<ReturnType<typeof supplierSchema>>;
