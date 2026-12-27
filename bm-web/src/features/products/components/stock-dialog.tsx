"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { useApiErrorToast } from "@/lib/use-api-error";
import { useIncreaseStock, useSellProduct } from "../hooks";
import { qtySchema, type QtyValues } from "../schemas";
import type { Product } from "../types";

export type StockMode = "sell" | "increase";

export function StockDialog({
  product,
  mode,
  onClose,
}: {
  product: Product | null;
  mode: StockMode;
  onClose: () => void;
}) {
  const t = useTranslations("products");
  const tc = useTranslations("common");
  const tv = useTranslations("validation");
  const onError = useApiErrorToast();
  const sell = useSellProduct();
  const increase = useIncreaseStock();
  const mutation = mode === "sell" ? sell : increase;

  const { register, handleSubmit, reset, formState } = useForm<QtyValues>({
    resolver: zodResolver(qtySchema(tv, mode === "sell" ? product?.stock_qty : undefined)),
    defaultValues: { qty: 1 },
  });

  return (
    <Dialog open={!!product} onOpenChange={(o) => !o && (reset(), onClose())}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{mode === "sell" ? t("sellTitle") : t("increaseTitle")}</DialogTitle>
          <DialogDescription>
            {product?.name} · {t("inStock", { count: product?.stock_qty ?? 0 })}
          </DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className="grid gap-4"
          onSubmit={handleSubmit((v) => {
            if (!product) return;
            mutation.mutate(
              { id: product.id, qty: v.qty },
              {
                onSuccess: () => {
                  toast.success(mode === "sell" ? t("sold") : t("stockIncreased"));
                  reset();
                  onClose();
                },
                onError: (err) => onError(err),
              },
            );
          })}
        >
          <FormField label={t("quantity")} htmlFor="qty" error={formState.errors.qty?.message}>
            <Input id="qty" type="number" min={1} inputMode="numeric" autoFocus aria-invalid={!!formState.errors.qty} {...register("qty", { valueAsNumber: true })} />
          </FormField>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {tc("cancel")}
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="animate-spin" />}
              {tc("confirm")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
