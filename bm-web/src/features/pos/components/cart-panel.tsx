"use client";
import { useLocale, useTranslations } from "next-intl";
import { Banknote, Loader2, Minus, Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/status-badge";
import { formatMoney } from "@/lib/format";
import type { Customer } from "@/features/customers/types";
import type { Product } from "@/features/products/types";

export interface CartViewLine {
  productId: number;
  quantity: number;
  product?: Product;
}

export function CartPanel({
  lines,
  customers,
  customerId,
  onCustomerChange,
  total,
  readOnly,
  status,
  errors,
  onQty,
  onRemove,
  onClear,
  onSaveDraft,
  onPay,
  saving,
  paying,
}: {
  lines: CartViewLine[];
  customers: Customer[];
  customerId: number;
  onCustomerChange: (id: number) => void;
  total: number;
  readOnly: boolean;
  status?: string;
  errors: { customer?: string; items?: string };
  onQty: (productId: number, qty: number) => void;
  onRemove: (productId: number) => void;
  onClear: () => void;
  onSaveDraft: () => void;
  onPay: () => void;
  saving: boolean;
  paying: boolean;
}) {
  const t = useTranslations("pos");
  const locale = useLocale();
  const units = lines.reduce((s, l) => s + l.quantity, 0);

  return (
    <section className="flex flex-col rounded-lg border bg-card" aria-label={t("cart")}>
      <div className="flex items-center justify-between border-b p-4">
        <h2 className="font-semibold">{t("cart")}</h2>
        <div className="flex items-center gap-2">
          {status && <StatusBadge status={status} />}
          {!readOnly && lines.length > 0 && (
            <Button variant="ghost" size="sm" onClick={onClear}>
              <Trash2 />
              {t("clear")}
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-1.5 border-b p-4">
        <label htmlFor="pos-customer" className="text-sm font-medium">{t("customer")}</label>
        <Select value={customerId ? String(customerId) : ""} onValueChange={(v) => onCustomerChange(Number(v))} disabled={readOnly}>
          <SelectTrigger id="pos-customer" aria-invalid={!!errors.customer}>
            <SelectValue placeholder={t("selectCustomer")} />
          </SelectTrigger>
          <SelectContent>
            {customers.map((c) => (
              <SelectItem key={c.id} value={String(c.id)}>{c.name} · {c.phone}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.customer && <p role="alert" className="text-xs text-destructive">{errors.customer}</p>}
      </div>

      <div className="max-h-[22rem] min-h-40 overflow-y-auto">
        {lines.length === 0 ? (
          <p className="p-10 text-center text-sm text-muted-foreground">{t("cartEmpty")}</p>
        ) : (
          <ul className="divide-y">
            {lines.map((l) => {
              const price = l.product?.price ?? 0;
              const max = l.product?.stock_qty ?? l.quantity;
              return (
                <li key={l.productId} className="grid gap-2 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{l.product?.name ?? `#${l.productId}`}</p>
                      <p className="text-xs text-muted-foreground">{formatMoney(price, locale)}</p>
                    </div>
                    <p className="text-sm font-semibold">{formatMoney(price * l.quantity, locale)}</p>
                  </div>
                  {!readOnly ? (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Button variant="outline" size="icon" className="size-8" onClick={() => onQty(l.productId, l.quantity - 1)} disabled={l.quantity <= 1} aria-label={t("decrease")}>
                          <Minus />
                        </Button>
                        <Input
                          type="number"
                          min={1}
                          max={max}
                          inputMode="numeric"
                          value={l.quantity}
                          onChange={(e) => onQty(l.productId, Number(e.target.value))}
                          className="h-8 w-14 px-1 text-center"
                          aria-label={t("quantity")}
                        />
                        <Button variant="outline" size="icon" className="size-8" onClick={() => onQty(l.productId, l.quantity + 1)} disabled={l.quantity >= max} aria-label={t("increase")}>
                          <Plus />
                        </Button>
                      </div>
                      <Button variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-destructive" onClick={() => onRemove(l.productId)} aria-label={t("removeLine")}>
                        <Trash2 />
                      </Button>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">× {l.quantity}</p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {errors.items && <p role="alert" className="px-4 pb-2 text-xs text-destructive">{errors.items}</p>}

      <div className="grid gap-3 border-t p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-muted-foreground">{t("totalUnits", { count: units })}</span>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">{t("total")}</p>
            <p className="text-2xl font-semibold">{formatMoney(total, locale)}</p>
          </div>
        </div>
        {!readOnly && (
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={onSaveDraft} disabled={saving || paying}>
              {saving ? <Loader2 className="animate-spin" /> : <Save />}
              {t("saveDraft")}
            </Button>
            <Button onClick={onPay} disabled={saving || paying}>
              {paying ? <Loader2 className="animate-spin" /> : <Banknote />}
              {t("pay")}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
