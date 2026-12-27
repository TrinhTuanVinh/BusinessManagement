"use client";
import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { useApiErrorToast } from "@/lib/use-api-error";
import { useCreateSupplier } from "../hooks";
import { supplierSchema, type SupplierValues } from "../schemas";

export function SupplierFormDialog() {
  const t = useTranslations("suppliers");
  const tc = useTranslations("common");
  const tv = useTranslations("validation");
  const onError = useApiErrorToast();
  const [open, setOpen] = React.useState(false);
  const create = useCreateSupplier();
  const { register, handleSubmit, reset, formState } = useForm<SupplierValues>({
    resolver: zodResolver(supplierSchema(tv)),
    defaultValues: { name: "", phone: "", email: "", address: "", taxCode: "" },
  });
  const e = formState.errors;

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
      <DialogTrigger asChild>
        <Button><Plus />{t("add")}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("addTitle")}</DialogTitle>
          <DialogDescription>{t("addDesc")}</DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className="grid gap-4"
          onSubmit={handleSubmit((v) =>
            create.mutate(v, { onSuccess: () => { toast.success(t("created")); setOpen(false); reset(); }, onError }),
          )}
        >
          <FormField label={t("name")} htmlFor="s-name" error={e.name?.message}>
            <Input id="s-name" aria-invalid={!!e.name} {...register("name")} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={t("phone")} htmlFor="s-phone" error={e.phone?.message}>
              <Input id="s-phone" type="tel" aria-invalid={!!e.phone} {...register("phone")} />
            </FormField>
            <FormField label={t("email")} htmlFor="s-email" error={e.email?.message}>
              <Input id="s-email" type="email" aria-invalid={!!e.email} {...register("email")} />
            </FormField>
          </div>
          <FormField label={t("taxCode")} htmlFor="s-tax" error={e.taxCode?.message}>
            <Input id="s-tax" inputMode="numeric" aria-invalid={!!e.taxCode} {...register("taxCode")} />
          </FormField>
          <FormField label={t("address")} htmlFor="s-addr">
            <Input id="s-addr" {...register("address")} />
          </FormField>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>{tc("cancel")}</Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending && <Loader2 className="animate-spin" />}{tc("save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
