"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Loader2, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { ApiError } from "@/lib/api/errors";
import { useRouter } from "@/i18n/navigation";
import { useApiErrorToast } from "@/lib/use-api-error";
import { invoiceApi } from "../api";
import { createInvoiceSchema, invoiceLookupSchema, type CreateInvoiceValues, type InvoiceLookupValues } from "../schemas";

export function InvoiceLookup() {
  const t = useTranslations("invoices");
  const tv = useTranslations("validation");
  const router = useRouter();
  const onError = useApiErrorToast();

  const lookup = useForm<InvoiceLookupValues>({ resolver: zodResolver(invoiceLookupSchema(tv)) });
  const create = useForm<CreateInvoiceValues>({ resolver: zodResolver(createInvoiceSchema(tv)) });

  const createMutation = useMutation({
    mutationFn: (v: CreateInvoiceValues) => invoiceApi.create(v.sales_order_id),
    onSuccess: (inv) => {
      toast.success(t("created"));
      router.push(`/invoices/${inv.id}`);
    },
    onError: (err) => (err instanceof ApiError && err.status === 409 ? toast.error(t("alreadyExists")) : onError(err)),
  });

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>{t("lookupTitle")}</CardTitle>
          <CardDescription>{t("lookupDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form noValidate className="flex items-start gap-2" onSubmit={lookup.handleSubmit((v) => router.push(`/invoices/${v.id}`))}>
            <FormField label={t("invoiceId")} htmlFor="inv-id" error={lookup.formState.errors.id?.message} className="flex-1">
              <Input id="inv-id" type="number" min={1} inputMode="numeric" {...lookup.register("id", { valueAsNumber: true })} />
            </FormField>
            <Button type="submit" className="mt-[1.375rem]">
              <Search />
              {t("open")}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("createTitle")}</CardTitle>
          <CardDescription>{t("createDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form noValidate className="flex items-start gap-2" onSubmit={create.handleSubmit((v) => createMutation.mutate(v))}>
            <FormField label={t("orderId")} htmlFor="inv-order" error={create.formState.errors.sales_order_id?.message} className="flex-1">
              <Input id="inv-order" type="number" min={1} inputMode="numeric" {...create.register("sales_order_id", { valueAsNumber: true })} />
            </FormField>
            <Button type="submit" className="mt-[1.375rem]" disabled={createMutation.isPending}>
              {createMutation.isPending ? <Loader2 className="animate-spin" /> : <Plus />}
              {t("create")}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
