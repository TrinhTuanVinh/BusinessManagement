"use client";
import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ScanBarcode, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/format";
import type { Product } from "@/features/products/types";

export function ProductPicker({
  products,
  inCart,
  isLoading,
  disabled,
  onAdd,
}: {
  products: Product[];
  inCart: Map<number, number>;
  isLoading: boolean;
  disabled: boolean;
  onAdd: (p: Product) => void;
}) {
  const t = useTranslations("pos");
  const locale = useLocale();
  const [q, setQ] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  const filtered = React.useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? products.filter((p) => p.name.toLowerCase().includes(s) || p.sku.toLowerCase().includes(s)) : products;
  }, [products, q]);

  const remaining = (p: Product) => p.stock_qty - (inCart.get(p.id) ?? 0);

  // Máy quét mã vạch gõ SKU rồi Enter: thêm đúng sản phẩm (hoặc kết quả duy nhất)
  const onEnter = () => {
    const s = q.trim().toLowerCase();
    if (!s) return;
    const exact = products.find((p) => p.sku.toLowerCase() === s) ?? (filtered.length === 1 ? filtered[0] : undefined);
    if (exact && remaining(exact) > 0) {
      onAdd(exact);
      setQ("");
      inputRef.current?.focus();
    }
  };

  return (
    <div className="rounded-lg border bg-card">
      <div className="border-b p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), onEnter())}
            placeholder={t("searchProducts")}
            aria-label={t("searchProducts")}
            className="pl-8"
            autoFocus
          />
        </div>
        <p className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
          <ScanBarcode className="size-3.5" />
          {t("scanHint")}
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
      ) : filtered.length === 0 ? (
        <p className="p-10 text-center text-sm text-muted-foreground">{t("noProducts")}</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p) => {
            const left = remaining(p);
            const out = left <= 0;
            const count = inCart.get(p.id) ?? 0;
            return (
              <button
                key={p.id}
                type="button"
                disabled={disabled || out}
                onClick={() => onAdd(p)}
                className={cn(
                  "relative flex min-h-24 cursor-pointer flex-col items-start gap-1 rounded-md border bg-card p-3 text-left transition-colors hover:border-primary hover:bg-accent/50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-border disabled:hover:bg-card",
                  count > 0 && "border-primary bg-accent/40",
                )}
              >
                <span className="line-clamp-2 text-sm font-medium leading-snug">{p.name}</span>
                <span className="font-mono text-[11px] text-muted-foreground">{p.sku}</span>
                <span className="mt-auto flex w-full items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-primary">{formatMoney(p.price, locale)}</span>
                  {out ? (
                    <Badge variant="destructive">{t("outOfStock")}</Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground">{t("left", { count: left })}</span>
                  )}
                </span>
                {count > 0 && (
                  <span className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
