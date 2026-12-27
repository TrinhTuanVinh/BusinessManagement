import { z } from "zod";
import type { TFn } from "@/lib/validation";

export const loginSchema = (t: TFn) =>
  z.object({
    email: z.string().min(1, t("required")).email(t("email")),
    password: z.string().min(6, t("minLength", { min: 6 })),
  });

export const registerSchema = (t: TFn) =>
  z
    .object({
      name: z.string().trim().min(1, t("required")),
      email: z.string().min(1, t("required")).email(t("email")),
      password: z.string().min(6, t("minLength", { min: 6 })).max(24, t("maxLength", { max: 24 })),
      confirm: z.string(),
    })
    .refine((v) => v.password === v.confirm, { path: ["confirm"], message: t("passwordMismatch") });

export type LoginValues = z.infer<ReturnType<typeof loginSchema>>;
export type RegisterValues = z.infer<ReturnType<typeof registerSchema>>;
