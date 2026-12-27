"use client";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Loader2, ShieldCheck, ShieldMinus } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/layout/error-state";
import { useApiErrorToast } from "@/lib/use-api-error";
import { useAssignRole, useRevokeRole, useRoles } from "../hooks";
import { roleAssignSchema, type RoleAssignValues } from "../schemas";

export function RolesPanel() {
  const t = useTranslations("roles");
  const tv = useTranslations("validation");
  const onError = useApiErrorToast();
  const { data: roles = [], isLoading, error, refetch } = useRoles();
  const assign = useAssignRole();
  const revoke = useRevokeRole();

  const { register, control, handleSubmit, getValues, trigger, formState } = useForm<RoleAssignValues>({
    resolver: zodResolver(roleAssignSchema(tv)),
    defaultValues: { role: "" },
  });

  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>{t("listTitle")}</CardTitle>
          <CardDescription>{t("listDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : (
            <div className="flex flex-wrap gap-2">
              {roles.map((r) => (
                <Badge key={r.id} variant="primary">
                  <ShieldCheck className="size-3" />
                  {r.name}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("manageTitle")}</CardTitle>
          <CardDescription>{t("manageDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            noValidate
            className="grid gap-4"
            onSubmit={handleSubmit((v) =>
              assign.mutate(v, { onSuccess: () => toast.success(t("assigned")), onError }),
            )}
          >
            <FormField label={t("userId")} htmlFor="r-user" error={formState.errors.userId?.message}>
              <Input id="r-user" type="number" min={1} inputMode="numeric" {...register("userId", { valueAsNumber: true })} />
            </FormField>
            <FormField label={t("role")} htmlFor="r-role" error={formState.errors.role?.message}>
              <Controller
                control={control}
                name="role"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="r-role">
                      <SelectValue placeholder={t("selectRole")} />
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((r) => (
                        <SelectItem key={r.id} value={r.name}>
                          {r.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
            <div className="flex gap-2">
              <Button type="submit" disabled={assign.isPending}>
                {assign.isPending ? <Loader2 className="animate-spin" /> : <ShieldCheck />}
                {t("assign")}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={revoke.isPending}
                onClick={async () => {
                  if (!(await trigger())) return;
                  const { userId, role } = getValues();
                  revoke.mutate({ userId, role }, { onSuccess: () => toast.success(t("revoked")), onError });
                }}
              >
                {revoke.isPending ? <Loader2 className="animate-spin" /> : <ShieldMinus />}
                {t("revoke")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
