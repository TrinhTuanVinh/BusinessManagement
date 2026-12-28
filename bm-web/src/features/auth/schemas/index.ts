import { z } from "zod";
import type { TFn } from "@/lib/validation";

export const loginSchema = (t: TFn) =>
  z.object({
    email: z.string().min(1, t("required")).email(t("email")),
    password: z.string().min(1, t("required")),
  });

export const registerSchema = (t: TFn) =>
  z
    .object({
      email: z.string().min(1, t("required")).email(t("email")),
      password: z.string().min(10, t("minLength", { min: 10 })).max(128, t("maxLength", { max: 128 })),
      confirm: z.string(),
    })
    .refine((v) => v.password === v.confirm, { path: ["confirm"], message: t("passwordMismatch") });

export type LoginValues = z.infer<ReturnType<typeof loginSchema>>;
export type RegisterValues = z.infer<ReturnType<typeof registerSchema>>;
