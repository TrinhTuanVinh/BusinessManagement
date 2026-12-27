"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Link, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { ApiError } from "@/lib/api/errors";
import { register as registerApi } from "../api";
import { registerSchema, type RegisterValues } from "../schemas";

export function RegisterForm() {
  const t = useTranslations("auth");
  const tv = useTranslations("validation");
  const router = useRouter();

  const { register, handleSubmit, formState } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema(tv)),
    defaultValues: { name: "", email: "", password: "", confirm: "" },
  });

  const mutation = useMutation({
    mutationFn: registerApi,
    onSuccess: () => {
      toast.success(t("registerSuccess"));
      router.replace("/login");
    },
  });

  const err = mutation.error;
  const errorMessage = err
    ? err instanceof ApiError && err.status === 409
      ? t("emailExists")
      : t("registerFailed")
    : null;
  const e = formState.errors;

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">{t("registerTitle")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t("registerDesc")}</p>

      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="mt-6 grid gap-4" noValidate>
        <FormField label={t("name")} htmlFor="name" error={e.name?.message}>
          <Input id="name" autoComplete="name" aria-invalid={!!e.name} {...register("name")} />
        </FormField>
        <FormField label={t("email")} htmlFor="email" error={e.email?.message}>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!e.email} {...register("email")} />
        </FormField>
        <FormField label={t("password")} htmlFor="password" error={e.password?.message} hint={t("passwordHint")}>
          <Input id="password" type="password" autoComplete="new-password" aria-invalid={!!e.password} {...register("password")} />
        </FormField>
        <FormField label={t("confirmPassword")} htmlFor="confirm" error={e.confirm?.message}>
          <Input id="confirm" type="password" autoComplete="new-password" aria-invalid={!!e.confirm} {...register("confirm")} />
        </FormField>
        {errorMessage && (
          <p role="alert" className="text-sm text-destructive">
            {errorMessage}
          </p>
        )}
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending && <Loader2 className="animate-spin" />}
          {t("register")}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        {t("haveAccount")}{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          {t("login")}
        </Link>
      </p>
    </div>
  );
}
