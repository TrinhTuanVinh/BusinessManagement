import { z } from "zod";
import type { TFn } from "@/lib/validation";

export const roleAssignSchema = (t: TFn) =>
  z.object({
    userId: z.number({ error: t("required") }).int().positive(t("greaterThanZero")),
    role: z.string().min(1, t("selectRequired")),
  });
export type RoleAssignValues = z.infer<ReturnType<typeof roleAssignSchema>>;
