import { z } from "zod";
import type { TFn } from "@/lib/validation";

export const customerSchema = (t: TFn) =>
  z.object({
    name: z.string().trim().min(1, t("required")),
    phone: z
      .string()
      .trim()
      .min(1, t("required"))
      .regex(/^[0-9+()\-\s.]{8,20}$/, t("phone")),
    email: z.string().trim().min(1, t("required")).email(t("email")),
    customerGroup: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    address: z.string().trim(),
  });
export type CustomerValues = z.infer<ReturnType<typeof customerSchema>>;
