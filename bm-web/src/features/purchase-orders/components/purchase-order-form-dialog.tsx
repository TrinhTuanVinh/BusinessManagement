"use client";
import * as React from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatMoney } from "@/lib/format";
import { useApiErrorToast } from "@/lib/use-api-error";
import { useProducts } from "@/features/products/hooks";
import { useSuppliers } from "@/features/suppliers/hooks";
import { useWarehouses } from "@/features/inventory/hooks";
import { useCreatePurchaseOrder } from "../hooks";
import { purchaseOrderSchema, type PurchaseOrderValues } from "../schemas";

const EMPTY_ITEM = { productId: 0, quantity: 1, unitCost: 0 };

export function PurchaseOrderFormDialog() {
  const t = useTranslations("purchase");
  const tc = useTranslations("common");
  const tv = useTranslations("validation");
  const locale = useLocale();
  const onError = useApiErrorToast();
  const [open, setOpen] = React.useState(false);
  const { data: suppliers = [] } = useSuppliers();
  const { data: warehouses = [] } = useWarehouses();
  const { data: products = [] } = useProducts();
  const create = useCreatePurchaseOrder();

  const { register, control, handleSubmit, reset, formState } = useForm<PurchaseOrderValues>({
    resolver: zodResolver(purchaseOrderSchema(tv)),
    defaultValues: { supplierId: 0, warehouseId: 0, items: [EMPTY_ITEM] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const items = useWatch({ control, name: "items" });
  const total = (items ?? []).reduce((s, it) => s + (Number.isFinite(it?.quantity) && Number.isFinite(it?.unitCost) ? it.quantity * it.unitCost : 0), 0);
  const e = formState.errors;

  const pickSelect = (name: "supplierId" | "warehouseId", id: string, placeholder: string, options: { id: number; label: string }[]) => (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Select value={field.value ? String(field.value) : ""} onValueChange={(v) => field.onChange(Number(v))}>
          <SelectTrigger id={id} aria-invalid={!!e[name]}><SelectValue placeholder={placeholder} /></SelectTrigger>
          <SelectContent>
            {options.map((o) => <SelectItem key={o.id} value={String(o.id)}>{o.label}</SelectItem>)}
          </SelectContent>
        </Select>
      )}
    />
  );

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset({ supplierId: 0, warehouseId: 0, items: [EMPTY_ITEM] }); }}>
      <DialogTrigger asChild>
        <Button><Plus />{t("add")}</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t("addTitle")}</DialogTitle>
          <DialogDescription>{t("addDesc")}</DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className="grid gap-4"
          onSubmit={handleSubmit((v) =>
            create.mutate(v, { onSuccess: (po) => { toast.success(t("created", { id: po.id })); setOpen(false); }, onError }),
          )}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={t("supplier")} htmlFor="po-supplier" error={e.supplierId?.message}>
              {pickSelect("supplierId", "po-supplier", t("selectSupplier"), suppliers.map((s) => ({ id: s.id, label: s.name })))}
            </FormField>
            <FormField label={t("warehouse")} htmlFor="po-wh" error={e.warehouseId?.message}>
              {pickSelect("warehouseId", "po-wh", t("selectWarehouse"), warehouses.map((w) => ({ id: w.id, label: w.name })))}
            </FormField>
          </div>

          <div className="grid gap-2">
            <span className="text-sm font-medium">{t("items")}</span>
            {fields.map((f, i) => {
              const rowErr = e.items?.[i];
              return (
                <div key={f.id} className="grid grid-cols-[1fr_5rem_8rem_auto] items-start gap-2 rounded-md border bg-card p-2">
                  <div>
                    <Controller
                      control={control}
                      name={`items.${i}.productId`}
                      render={({ field }) => (
                        <Select value={field.value ? String(field.value) : ""} onValueChange={(v) => field.onChange(Number(v))}>
                          <SelectTrigger aria-label={t("product")} aria-invalid={!!rowErr?.productId}><SelectValue placeholder={t("selectProduct")} /></SelectTrigger>
                          <SelectContent>
                            {products.map((p) => <SelectItem key={p.id} value={String(p.id)}>{p.name} · {p.sku}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    {rowErr?.productId && <p role="alert" className="mt-1 text-xs text-destructive">{rowErr.productId.message}</p>}
                  </div>
                  <div>
                    <Input type="number" min={1} inputMode="numeric" aria-label={t("quantity")} aria-invalid={!!rowErr?.quantity} {...register(`items.${i}.quantity`, { valueAsNumber: true })} />
                    {rowErr?.quantity && <p role="alert" className="mt-1 text-xs text-destructive">{rowErr.quantity.message}</p>}
                  </div>
                  <div>
                    <Input type="number" min={0} step="any" inputMode="decimal" placeholder={t("unitCost")} aria-label={t("unitCost")} aria-invalid={!!rowErr?.unitCost} {...register(`items.${i}.unitCost`, { valueAsNumber: true })} />
                    {rowErr?.unitCost && <p role="alert" className="mt-1 text-xs text-destructive">{rowErr.unitCost.message}</p>}
                  </div>
                  <Button type="button" variant="ghost" size="icon" disabled={fields.length === 1} onClick={() => remove(i)} aria-label={t("removeItem")}>
                    <Trash2 />
                  </Button>
                </div>
              );
            })}
            {e.items?.message && <p role="alert" className="text-xs text-destructive">{e.items.message}</p>}
            <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => append(EMPTY_ITEM)}><Plus />{t("addItem")}</Button>
          </div>

          <div className="flex items-center justify-between rounded-md bg-muted px-3 py-2">
            <span className="text-sm text-muted-foreground">{t("estimatedTotal")}</span>
            <span className="text-lg font-semibold">{formatMoney(total, locale)}</span>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>{tc("cancel")}</Button>
            <Button type="submit" disabled={create.isPending}>{create.isPending && <Loader2 className="animate-spin" />}{t("create")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
