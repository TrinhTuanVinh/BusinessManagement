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
import { useCreateProduct, useUpdateProduct } from "../hooks";
import type { Product } from "../types";
import { productSchema, type ProductValues } from "../schemas";

/** Không truyền product = tạo mới. Khi sửa, tồn kho không đổi được (API không cho). */
export function ProductFormDialog({ product, onClose }: { product?: Product; onClose?: () => void }) {
  const t = useTranslations("products");
  const tc = useTranslations("common");
  const tv = useTranslations("validation");
  const [open, setOpen] = React.useState(!!product);
  const onError = useApiErrorToast();
  const create = useCreateProduct();
  const update = useUpdateProduct();

  const { register, handleSubmit, reset, formState } = useForm<ProductValues>({
    resolver: zodResolver(productSchema(tv)),
    defaultValues: product
      ? { name: product.name, category: product.category, price: product.price, stock: product.stock }
      : { name: "", category: "", stock: 0 },
  });
  const e = formState.errors;

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) {
          reset();
          onClose?.();
        }
      }}
    >
      {!product && (
        <DialogTrigger asChild>
          <Button>
            <Plus />
            {t("add")}
          </Button>
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{product ? t("editTitle") : t("addTitle")}</DialogTitle>
          <DialogDescription>{product ? t("editDesc") : t("addDesc")}</DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className="grid gap-4"
          onSubmit={handleSubmit((v) => {
            const done = () => {
              toast.success(product ? t("updated") : t("created"));
              setOpen(false);
              reset();
              onClose?.();
            };
            if (product)
              update.mutate({ id: product.id, values: { name: v.name, category: v.category, price: v.price } }, { onSuccess: done, onError });
            else create.mutate(v, { onSuccess: done, onError });
          })}
        >
          <FormField label={t("name")} htmlFor="p-name" error={e.name?.message}>
            <Input id="p-name" aria-invalid={!!e.name} {...register("name")} />
          </FormField>
          <FormField label={t("category")} htmlFor="p-category" error={e.category?.message}>
            <Input id="p-category" aria-invalid={!!e.category} {...register("category")} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label={t("price")} htmlFor="p-price" error={e.price?.message}>
              <Input id="p-price" type="number" step="any" min={0} inputMode="decimal" aria-invalid={!!e.price} {...register("price", { valueAsNumber: true })} />
            </FormField>
            <FormField label={t("stockQty")} htmlFor="p-stock" error={e.stock?.message}>
              <Input id="p-stock" type="number" min={0} inputMode="numeric" disabled={!!product} aria-invalid={!!e.stock} {...register("stock", { valueAsNumber: true })} />
            </FormField>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => {
              setOpen(false);
              onClose?.();
            }}>
              {tc("cancel")}
            </Button>
            <Button type="submit" disabled={create.isPending || update.isPending}>
              {(create.isPending || update.isPending) && <Loader2 className="animate-spin" />}
              {tc("save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
