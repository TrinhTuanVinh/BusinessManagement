"use client";
import * as React from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useLocale, useTranslations } from "next-intl";
import { GripVertical, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatMoney } from "@/lib/format";
import { useApiErrorToast } from "@/lib/use-api-error";
import { useCustomers } from "@/features/customers/hooks";
import { useProducts } from "@/features/products/hooks";
import type { Product } from "@/features/products/types";
import { useCreateSalesOrder } from "../hooks";
import { salesOrderSchema, type SalesOrderValues } from "../schemas";

const EMPTY_ITEM = { productId: 0, quantity: 1 };

function SortableItemRow({
  id,
  index,
  products,
  control,
  register,
  errors,
  onRemove,
  canRemove,
}: {
  id: string;
  index: number;
  products: Product[];
  control: any;
  register: any;
  errors: any;
  onRemove: () => void;
  canRemove: boolean;
}) {
  const t = useTranslations("orders");
  const locale = useLocale();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const productId = useWatch({ control, name: `items.${index}.productId` }) as number;
  const quantity = useWatch({ control, name: `items.${index}.quantity` }) as number;
  const product = products.find((p) => p.id === productId);
  const lineTotal = product && Number.isFinite(quantity) ? product.price * quantity : 0;
  const rowErr = errors?.items?.[index];

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`grid grid-cols-[auto_1fr_5.5rem_auto] items-start gap-2 rounded-md border bg-card p-2 ${isDragging ? "relative z-10 shadow-md" : ""}`}
    >
      <button
        type="button"
        className="mt-1.5 cursor-grab touch-none rounded p-1 text-muted-foreground hover:bg-accent active:cursor-grabbing"
        aria-label={t("dragHandle")}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-4" />
      </button>
      <div className="grid gap-1">
        <Controller
          control={control}
          name={`items.${index}.productId`}
          render={({ field }) => (
            <Select value={field.value ? String(field.value) : ""} onValueChange={(v) => field.onChange(Number(v))}>
              <SelectTrigger aria-label={t("product")} aria-invalid={!!rowErr?.productId}>
                <SelectValue placeholder={t("selectProduct")} />
              </SelectTrigger>
              <SelectContent>
                {products.map((p) => (
                  <SelectItem key={p.id} value={String(p.id)} disabled={p.stock_qty === 0}>
                    {p.name} · {formatMoney(p.price, locale)} · {t("stock", { count: p.stock_qty })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <p className="text-xs text-muted-foreground">{product ? formatMoney(lineTotal, locale) : "\u00A0"}</p>
        {rowErr?.productId && <p role="alert" className="text-xs text-destructive">{rowErr.productId.message}</p>}
      </div>
      <div>
        <Input type="number" min={1} inputMode="numeric" aria-label={t("quantity")} aria-invalid={!!rowErr?.quantity} {...register(`items.${index}.quantity`, { valueAsNumber: true })} />
        {rowErr?.quantity && <p role="alert" className="mt-1 text-xs text-destructive">{rowErr.quantity.message}</p>}
      </div>
      <Button type="button" variant="ghost" size="icon" onClick={onRemove} disabled={!canRemove} aria-label={t("removeItem")}>
        <Trash2 />
      </Button>
    </div>
  );
}

export function OrderFormDialog() {
  const t = useTranslations("orders");
  const tc = useTranslations("common");
  const tv = useTranslations("validation");
  const locale = useLocale();
  const onError = useApiErrorToast();
  const [open, setOpen] = React.useState(false);
  const { data: customers = [] } = useCustomers();
  const { data: products = [] } = useProducts();
  const create = useCreateSalesOrder();

  const { register, control, handleSubmit, reset, formState } = useForm<SalesOrderValues>({
    resolver: zodResolver(salesOrderSchema(tv)),
    defaultValues: { customerId: 0, items: [EMPTY_ITEM] },
  });
  const { fields, append, remove, move } = useFieldArray({ control, name: "items" });
  const items = useWatch({ control, name: "items" });

  const total = (items ?? []).reduce((sum, it) => {
    const p = products.find((x) => x.id === it?.productId);
    return sum + (p && Number.isFinite(it.quantity) ? p.price * it.quantity : 0);
  }, 0);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    move(
      fields.findIndex((f) => f.id === active.id),
      fields.findIndex((f) => f.id === over.id),
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) reset({ customerId: 0, items: [EMPTY_ITEM] });
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus />
          {t("add")}
        </Button>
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
            create.mutate(v, {
              onSuccess: (order) => {
                toast.success(t("created", { id: order.id }));
                setOpen(false);
              },
              onError,
            }),
          )}
        >
          <FormField label={t("customer")} htmlFor="o-customer" error={formState.errors.customerId?.message}>
            <Controller
              control={control}
              name="customerId"
              render={({ field }) => (
                <Select value={field.value ? String(field.value) : ""} onValueChange={(v) => field.onChange(Number(v))}>
                  <SelectTrigger id="o-customer" aria-invalid={!!formState.errors.customerId}>
                    <SelectValue placeholder={t("selectCustomer")} />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.fullName} · {c.phone}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>

          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{t("items")}</span>
              <span className="text-xs text-muted-foreground">{t("dragHint")}</span>
            </div>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext items={fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
                <div className="grid gap-2">
                  {fields.map((f, i) => (
                    <SortableItemRow
                      key={f.id}
                      id={f.id}
                      index={i}
                      products={products}
                      control={control}
                      register={register}
                      errors={formState.errors}
                      onRemove={() => remove(i)}
                      canRemove={fields.length > 1}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
            {formState.errors.items?.message && (
              <p role="alert" className="text-xs text-destructive">{formState.errors.items.message}</p>
            )}
            <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => append(EMPTY_ITEM)}>
              <Plus />
              {t("addItem")}
            </Button>
          </div>

          <div className="flex items-center justify-between rounded-md bg-muted px-3 py-2">
            <span className="text-sm text-muted-foreground">{t("estimatedTotal")}</span>
            <span className="text-lg font-semibold">{formatMoney(total, locale)}</span>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {tc("cancel")}
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending && <Loader2 className="animate-spin" />}
              {t("create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
