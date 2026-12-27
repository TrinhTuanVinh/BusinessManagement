"use client";
import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Database, Loader2 } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { ApiError } from "@/lib/api/errors";
import { DEMO_ENABLED } from "@/lib/api/demo";
import { login, loginDemo, logout } from "../api";
import { loginSchema, type LoginValues } from "../schemas";

export function LoginForm() {
  const t = useTranslations("auth");
  const tv = useTranslations("validation");
  const router = useRouter();
  const expired = useSearchParams().has("expired");

  // Phiên hết hạn: xoá cookie cũ để middleware không đẩy ngược về trang chủ
  React.useEffect(() => {
    if (expired) logout().catch(() => {});
  }, [expired]);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema(tv)),
    defaultValues: { email: "", password: "" },
  });
  const { register, handleSubmit, formState } = form;

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: () => {
      router.replace("/");
      router.refresh();
    },
  });

  const demo = useMutation({
    mutationFn: loginDemo,
    onSuccess: () => {
      router.replace("/");
      router.refresh();
    },
  });

  const errorMessage = mutation.error
    ? mutation.error instanceof ApiError && mutation.error.status === 401
      ? t("invalidCredentials")
      : mutation.error instanceof ApiError && mutation.error.status === 502
        ? t("serverDown")
        : t("loginFailed")
    : null;

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">{t("loginTitle")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t("loginDesc")}</p>

      {expired && !mutation.error && (
        <p role="status" className="mt-4 rounded-md bg-warning-soft px-3 py-2 text-sm text-warning">
          {t("sessionExpired")}
        </p>
      )}

      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="mt-6 grid gap-4" noValidate>
        <FormField label={t("email")} htmlFor="email" error={formState.errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!formState.errors.email} {...register("email")} />
        </FormField>
        <FormField label={t("password")} htmlFor="password" error={formState.errors.password?.message}>
          <Input id="password" type="password" autoComplete="current-password" aria-invalid={!!formState.errors.password} {...register("password")} />
        </FormField>
        {errorMessage && (
          <p role="alert" className="text-sm text-destructive">
            {errorMessage}
          </p>
        )}
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending && <Loader2 className="animate-spin" />}
          {t("login")}
        </Button>
      </form>

      {DEMO_ENABLED && (
        <div className="mt-4">
          <div className="relative my-4 text-center text-xs text-muted-foreground before:absolute before:left-0 before:top-1/2 before:h-px before:w-[42%] before:bg-border after:absolute after:right-0 after:top-1/2 after:h-px after:w-[42%] after:bg-border">
            {t("or")}
          </div>
          <Button type="button" variant="outline" className="w-full" disabled={demo.isPending} onClick={() => demo.mutate()}>
            {demo.isPending ? <Loader2 className="animate-spin" /> : <Database />}
            {t("demoLogin")}
          </Button>
          <p className="mt-2 text-center text-xs text-muted-foreground">{t("demoHint")}</p>
        </div>
      )}

      <p className="mt-6 text-sm text-muted-foreground">
        {t("noAccount")}{" "}
        <Link href="/register" className="font-medium text-primary hover:underline">
          {t("register")}
        </Link>
      </p>
    </div>
  );
}
