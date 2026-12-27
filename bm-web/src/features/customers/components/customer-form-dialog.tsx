"use client";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useApiErrorToast } from "@/lib/use-api-error";
import { useCreateCustomer, useUpdateCustomer } from "../hooks";
import { customerSchema, type CustomerValues } from "../schemas";
import type { Customer } from "../types";

const EMPTY: CustomerValues = { name: "", phone: "", email: "", customerGroup: 2, address: "" };

/** Dùng cho cả tạo mới (customer = undefined) và chỉnh sửa. Chế độ sửa do component cha điều khiển `open`. */
export function CustomerFormDialog({
  customer,
  open,
  onOpenChange,
}: {
  customer?: Customer | null;
  open?: boolean;
  onOpenChange?: (o: boolean) => void;
}) {
  const t = useTranslations("customers");
  const tc = useTranslations("common");
  const tv = useTranslations("validation");
  const onError = useApiErrorToast();
  const create = useCreateCustomer();
  const update = useUpdateCustomer();
  const [innerOpen, setInnerOpen] = React.useState(false);
  const isEdit = !!customer;
  const isOpen = isEdit ? !!open : innerOpen;
  const setOpen = isEdit ? (o: boolean) => onOpenChange?.(o) : setInnerOpen;

  const { register, control, handleSubmit, reset, formState } = useForm<CustomerValues>({
    resolver: zodResolver(customerSchema(tv)),
    defaultValues: EMPTY,
  });
  const e = formState.errors;

  React.useEffect(() => {
    if (isOpen) reset(customer ? { name: customer.name, phone: customer.phone, email: customer.email, customerGroup: customer.customerGroup, address: customer.address } : EMPTY);
  }, [isOpen, customer, reset]);

  const pending = create.isPending || update.isPending;
  const done = () => {
    toast.success(isEdit ? t("updated") : t("created"));
    setOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      {!isEdit && (
        <DialogTrigger asChild>
          <Button>
            <Plus />
            {t("add")}
          </Button>
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? t("editTitle") : t("addTitle")}</DialogTitle>
          <DialogDescription>{isEdit ? t("editDesc") : t("addDesc")}</DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className="grid gap-4"
          onSubmit={handleSubmit((v) => {
            if (isEdit && customer) update.mutate({ id: customer.id, values: v }, { onSuccess: done, onError });
            else create.mutate(v, { onSuccess: done, onError });
          })}
        >
          <FormField label={t("name")} htmlFor="c-name" error={e.name?.message}>
            <Input id="c-name" aria-invalid={!!e.name} {...register("name")} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={t("phone")} htmlFor="c-phone" error={e.phone?.message}>
              <Input id="c-phone" type="tel" aria-invalid={!!e.phone} {...register("phone")} />
            </FormField>
            <FormField label={t("email")} htmlFor="c-email" error={e.email?.message}>
              <Input id="c-email" type="email" aria-invalid={!!e.email} {...register("email")} />
            </FormField>
          </div>
          <FormField label={t("group")} htmlFor="c-group" error={e.customerGroup?.message}>
            <Controller
              control={control}
              name="customerGroup"
              render={({ field }) => (
                <Select value={String(field.value)} onValueChange={(v) => field.onChange(Number(v))}>
                  <SelectTrigger id="c-group">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">{t("groups.vip")}</SelectItem>
                    <SelectItem value="2">{t("groups.regular")}</SelectItem>
                    <SelectItem value="3">{t("groups.wholesale")}</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>
          <FormField label={t("address")} htmlFor="c-address" error={e.address?.message}>
            <Input id="c-address" {...register("address")} />
          </FormField>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {tc("cancel")}
            </Button>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              {tc("save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
