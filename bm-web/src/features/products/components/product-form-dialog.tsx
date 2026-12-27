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
import { useCreateProduct } from "../hooks";
import { productSchema, type ProductValues } from "../schemas";

export function ProductFormDialog() {
  const t = useTranslations("products");
  const tc = useTranslations("common");
  const tv = useTranslations("validation");
  const [open, setOpen] = React.useState(false);
  const onError = useApiErrorToast();
  const create = useCreateProduct();

  const { register, handleSubmit, reset, formState } = useForm<ProductValues>({
    resolver: zodResolver(productSchema(tv)),
    defaultValues: { name: "", sku: "", stock_qty: 0 },
  });
  const e = formState.errors;

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus />
          {t("add")}
        </Button>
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
            create.mutate(v, {
              onSuccess: () => {
                toast.success(t("created"));
                setOpen(false);
                reset();
              },
              onError: (err) => onError(err),
            }),
          )}
        >
          <FormField label={t("name")} htmlFor="p-name" error={e.name?.message}>
            <Input id="p-name" aria-invalid={!!e.name} {...register("name")} />
          </FormField>
          <FormField label={t("sku")} htmlFor="p-sku" error={e.sku?.message}>
            <Input id="p-sku" aria-invalid={!!e.sku} {...register("sku")} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label={t("price")} htmlFor="p-price" error={e.price?.message}>
              <Input id="p-price" type="number" step="any" min={0} inputMode="decimal" aria-invalid={!!e.price} {...register("price", { valueAsNumber: true })} />
            </FormField>
            <FormField label={t("stockQty")} htmlFor="p-stock" error={e.stock_qty?.message}>
              <Input id="p-stock" type="number" min={0} inputMode="numeric" aria-invalid={!!e.stock_qty} {...register("stock_qty", { valueAsNumber: true })} />
            </FormField>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {tc("cancel")}
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending && <Loader2 className="animate-spin" />}
              {tc("save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
