"use client";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { Loader2, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatMoney } from "@/lib/format";
import { useApiErrorToast } from "@/lib/use-api-error";
import { useRecordPayment } from "../hooks";
import { paymentSchema, type PaymentValues } from "../schemas";
import { PAYMENT_METHODS } from "../types";

export function PaymentDialog({ invoiceId, remaining }: { invoiceId: number; remaining: number }) {
  const t = useTranslations("invoices");
  const tc = useTranslations("common");
  const tv = useTranslations("validation");
  const locale = useLocale();
  const onError = useApiErrorToast();
  const [open, setOpen] = React.useState(false);
  const pay = useRecordPayment(invoiceId);

  const { register, control, handleSubmit, reset, formState } = useForm<PaymentValues>({
    resolver: zodResolver(paymentSchema(tv, remaining)),
    defaultValues: { amount: remaining, method: "cash" },
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) reset({ amount: remaining, method: "cash" });
      }}
    >
      <DialogTrigger asChild>
        <Button disabled={remaining <= 0}>
          <Wallet />
          {t("recordPayment")}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{t("recordPayment")}</DialogTitle>
          <DialogDescription>{t("remaining", { amount: formatMoney(remaining, locale) })}</DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className="grid gap-4"
          onSubmit={handleSubmit((v) =>
            pay.mutate(
              { amount: String(v.amount), method: v.method },
              {
                onSuccess: () => {
                  toast.success(t("paymentRecorded"));
                  setOpen(false);
                },
                onError,
              },
            ),
          )}
        >
          <FormField label={t("amount")} htmlFor="pay-amount" error={formState.errors.amount?.message}>
            <Input id="pay-amount" type="number" step="any" min={0} inputMode="decimal" aria-invalid={!!formState.errors.amount} {...register("amount", { valueAsNumber: true })} />
          </FormField>
          <FormField label={t("method")} htmlFor="pay-method" error={formState.errors.method?.message}>
            <Controller
              control={control}
              name="method"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="pay-method">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAYMENT_METHODS.map((m) => (
                      <SelectItem key={m} value={m}>
                        {t(`methods.${m}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {tc("cancel")}
            </Button>
            <Button type="submit" disabled={pay.isPending}>
              {pay.isPending && <Loader2 className="animate-spin" />}
              {tc("confirm")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
