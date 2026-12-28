import { z } from "zod";
import type { TFn } from "@/lib/validation";

export const customerSchema = (t: TFn) =>
  z.object({
    fullName: z.string().trim().min(1, t("required")).max(200, t("maxLength", { max: 200 })),
    email: z.string().trim().min(1, t("required")).email(t("email")),
    phone: z.string().trim().max(30, t("maxLength", { max: 30 })),
    address: z.string().trim().max(500, t("maxLength", { max: 500 })),
  });
export type CustomerValues = z.infer<ReturnType<typeof customerSchema>>;
