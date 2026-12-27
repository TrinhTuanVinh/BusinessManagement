"use client";
import * as React from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatMoney } from "@/lib/format";
import { PAYMENT_METHODS } from "@/features/invoices/types";
import { posPaymentSchema, type PosPaymentValues } from "../schemas";

export function PosPaymentDialog({
  open,
  onOpenChange,
  total,
  pending,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  total: number;
  pending: boolean;
  onSubmit: (v: PosPaymentValues) => void;
}) {
  const t = useTranslations("pos");
  const ti = useTranslations("invoices");
  const tc = useTranslations("common");
  const tv = useTranslations("validation");
  const locale = useLocale();

  const { register, control, handleSubmit, reset, setValue, formState } = useForm<PosPaymentValues>({
    resolver: zodResolver(posPaymentSchema(tv, total, formatMoney(total, locale))),
    defaultValues: { method: "cash", received: total },
  });
  React.useEffect(() => {
    if (open) reset({ method: "cash", received: total });
  }, [open, total, reset]);

  const method = useWatch({ control, name: "method" });
  const received = useWatch({ control, name: "received" });
  const change = method === "cash" && Number.isFinite(received) ? received - total : 0;

  return (
    <Dialog open={open} onOpenChange={(o) => !pending && onOpenChange(o)}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{t("paymentTitle")}</DialogTitle>
          <DialogDescription>{t("paymentDesc")}</DialogDescription>
        </DialogHeader>
        <div className="rounded-md bg-muted px-4 py-3 text-center">
          <p className="text-xs text-muted-foreground">{t("amountDue")}</p>
          <p className="text-3xl font-semibold text-primary">{formatMoney(total, locale)}</p>
        </div>
        <form noValidate className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
          <FormField label={ti("method")} htmlFor="pos-method" error={formState.errors.method?.message}>
            <Controller
              control={control}
              name="method"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="pos-method"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PAYMENT_METHODS.map((m) => <SelectItem key={m} value={m}>{ti(`methods.${m}`)}</SelectItem>)}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>
          {method === "cash" && (
            <div className="grid gap-2">
              <FormField label={t("cashReceived")} htmlFor="pos-received" error={formState.errors.received?.message}>
                <div className="flex gap-2">
                  <Input id="pos-received" type="number" min={0} step="any" inputMode="decimal" aria-invalid={!!formState.errors.received} {...register("received", { valueAsNumber: true })} />
                  <Button type="button" variant="outline" onClick={() => setValue("received", total, { shouldValidate: true })}>{t("exact")}</Button>
                </div>
              </FormField>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{t("change")}</span>
                <span className="font-semibold">{formatMoney(Math.max(change, 0), locale)}</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={pending} onClick={() => onOpenChange(false)}>{tc("cancel")}</Button>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              {t("confirmPay")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
