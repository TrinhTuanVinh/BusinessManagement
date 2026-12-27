"use client";
import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { CheckCircle2, ListOrdered, Lock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/layout/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { Link, useRouter } from "@/i18n/navigation";
import { ApiError } from "@/lib/api/errors";
import { formatMoney, toNumber } from "@/lib/format";
import { useApiErrorToast } from "@/lib/use-api-error";
import { useCustomers } from "@/features/customers/hooks";
import { useProducts } from "@/features/products/hooks";
import type { Product } from "@/features/products/types";
import { useSalesOrder } from "@/features/sales-orders/hooks";
import { salesOrderSchema } from "@/features/sales-orders/schemas";
import { CheckoutError } from "../api";
import { useCheckout, useSaveDraft } from "../hooks";
import type { CartLine, PaidSummary, PosPayload } from "../types";
import type { PosPaymentValues } from "../schemas";
import { CartPanel } from "./cart-panel";
import { PosPaymentDialog } from "./pos-payment-dialog";
import { ProductPicker } from "./product-picker";

type FormErrors = { customer?: string; items?: string };

export function PosScreen({ orderId }: { orderId?: number }) {
  const t = useTranslations("pos");
  const ti = useTranslations("invoices");
  const tv = useTranslations("validation");
  const locale = useLocale();
  const router = useRouter();
  const onError = useApiErrorToast();

  const productsQ = useProducts();
  const customersQ = useCustomers();
  const orderQ = useSalesOrder(orderId ?? Number.NaN);
  const order = orderId ? orderQ.data : undefined;

  const [cart, setCart] = React.useState<CartLine[]>([]);
  const [customerId, setCustomerId] = React.useState(0);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [payOpen, setPayOpen] = React.useState(false);
  const [paid, setPaid] = React.useState<PaidSummary | null>(null);
  const loadedFor = React.useRef<number | null>(null);

  const saveDraft = useSaveDraft();
  const checkout = useCheckout();

  // Nạp đơn có sẵn vào giỏ đúng một lần (không ghi đè khi refetch sau khi lưu)
  React.useEffect(() => {
    if (order && loadedFor.current !== order.id) {
      loadedFor.current = order.id;
      setCustomerId(order.customerId);
      setCart((order.items ?? []).map((i) => ({ productId: i.productId, quantity: i.quantity })));
    }
  }, [order]);

  const products = productsQ.data ?? [];
  const productMap = React.useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const inCart = React.useMemo(() => new Map(cart.map((l) => [l.productId, l.quantity])), [cart]);
  const lines = cart.map((l) => ({ ...l, product: productMap.get(l.productId) }));
  const readOnly = !!order && order.status !== "draft";
  const total = readOnly ? toNumber(order?.total) : lines.reduce((s, l) => s + (l.product ? l.product.price * l.quantity : 0), 0);

  const add = (p: Product) => {
    setErrors((e) => ({ ...e, items: undefined }));
    setCart((c) => {
      const ex = c.find((l) => l.productId === p.id);
      if (!ex) return p.stock_qty > 0 ? [...c, { productId: p.id, quantity: 1 }] : c;
      if (ex.quantity >= p.stock_qty) return c;
      return c.map((l) => (l.productId === p.id ? { ...l, quantity: l.quantity + 1 } : l));
    });
  };
  const setQty = (productId: number, qty: number) => {
    const max = productMap.get(productId)?.stock_qty ?? Number.MAX_SAFE_INTEGER;
    const q = Math.min(Math.max(Number.isFinite(qty) ? Math.trunc(qty) : 1, 1), max);
    setCart((c) => c.map((l) => (l.productId === productId ? { ...l, quantity: q } : l)));
  };
  const remove = (productId: number) => setCart((c) => c.filter((l) => l.productId !== productId));
  const resetAll = () => {
    setCart([]);
    setCustomerId(0);
    setErrors({});
    setPaid(null);
    setPayOpen(false);
  };

  /** Kiểm tra bằng zod (dùng lại schema của sales-orders). */
  const validate = (): PosPayload | null => {
    const parsed = salesOrderSchema(tv).safeParse({ customerId, items: cart });
    if (!parsed.success) {
      const e: FormErrors = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === "customerId") e.customer ??= issue.message;
        else e.items ??= issue.message;
      }
      setErrors(e);
      return null;
    }
    setErrors({});
    return parsed.data;
  };

  const handleSaveDraft = () => {
    const payload = validate();
    if (!payload) return;
    saveDraft.mutate(
      { id: orderId ?? null, payload },
      {
        onSuccess: (o) => {
          toast.success(t("draftSaved", { id: o.id }));
          if (!orderId) router.replace(`/pos/${o.id}`);
        },
        onError: (err) =>
          err instanceof ApiError && (err.status === 404 || err.status === 405) ? toast.error(t("draftUnsupported")) : onError(err),
      },
    );
  };

  const handlePayClick = () => {
    if (validate()) setPayOpen(true);
  };

  const handleCheckout = (v: PosPaymentValues) => {
    const payload = validate();
    if (!payload) return setPayOpen(false);
    checkout.mutate(
      { orderId: orderId ?? null, payload, method: v.method },
      {
        onSuccess: ({ order: o, invoice }) => {
          setPayOpen(false);
          setPaid({
            orderId: o.id,
            invoiceId: invoice.id,
            total: o.total,
            method: v.method,
            change: v.method === "cash" ? Math.max(v.received - toNumber(o.total), 0) : 0,
          });
        },
        onError: (err) => {
          setPayOpen(false);
          if (err instanceof CheckoutError && err.stage !== "order") {
            // Đơn đã tạo nhưng chưa thu được tiền: đưa người dùng tới nơi hoàn tất thanh toán
            toast.error(t("partialFail", { id: err.orderId ?? 0 }));
            router.push(err.invoiceId ? `/invoices/${err.invoiceId}` : `/sales-orders/${err.orderId}`);
            return;
          }
          onError(err instanceof CheckoutError ? err.original : err);
        },
      },
    );
  };

  if (orderId && orderQ.error) return <ErrorState error={orderQ.error} onRetry={() => orderQ.refetch()} />;
  if (orderId && !order) return <Skeleton className="h-96 w-full" />;

  return (
    <>
      <PageHeader
        title={orderId ? t("editOrder", { id: orderId }) : t("newOrder")}
        description={readOnly ? undefined : t("subtitle")}
        actions={
          <Button asChild variant="outline">
            <Link href="/sales-orders">
              <ListOrdered />
              {t("orderList")}
            </Link>
          </Button>
        }
      />

      {readOnly && order && (
        <div role="status" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/30 bg-warning-soft px-4 py-3 text-sm text-warning">
          <span className="flex items-center gap-2">
            <Lock className="size-4" />
            {t("readOnlyDesc")}
          </span>
          <Button asChild variant="outline" size="sm" className="bg-card text-foreground">
            <Link href={`/sales-orders/${order.id}`}>{t("viewDetail")}</Link>
          </Button>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_26rem]">
        {productsQ.error ? (
          <ErrorState error={productsQ.error} onRetry={() => productsQ.refetch()} />
        ) : (
          <ProductPicker products={products} inCart={inCart} isLoading={productsQ.isLoading} disabled={readOnly} onAdd={add} />
        )}
        <div className="lg:sticky lg:top-20 lg:self-start">
          <CartPanel
            lines={lines}
            customers={customersQ.data ?? []}
            customerId={customerId}
            onCustomerChange={(id) => {
              setCustomerId(id);
              setErrors((e) => ({ ...e, customer: undefined }));
            }}
            total={total}
            readOnly={readOnly}
            status={order?.status ?? (orderId ? undefined : "draft")}
            errors={errors}
            onQty={setQty}
            onRemove={remove}
            onClear={resetAll}
            onSaveDraft={handleSaveDraft}
            onPay={handlePayClick}
            saving={saveDraft.isPending}
            paying={checkout.isPending}
          />
        </div>
      </div>

      <PosPaymentDialog open={payOpen} onOpenChange={setPayOpen} total={total} pending={checkout.isPending} onSubmit={handleCheckout} />

      <Dialog open={!!paid} onOpenChange={(o) => !o && resetAll()}>
        <DialogContent className="max-w-sm text-center">
          <DialogHeader className="items-center">
            <CheckCircle2 className="size-12 text-success" />
            <DialogTitle>{t("paidTitle")}</DialogTitle>
            <DialogDescription>
              {paid && t("paidDesc", { order: paid.orderId, invoice: paid.invoiceId })}
            </DialogDescription>
          </DialogHeader>
          {paid && (
            <div className="grid gap-2 rounded-md bg-muted p-4 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">{t("total")}</span><span className="font-semibold">{formatMoney(paid.total, locale)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">{ti("method")}</span><span>{ti(`methods.${paid.method}`)}</span></div>
              {paid.method === "cash" && (
                <div className="flex justify-between"><span className="text-muted-foreground">{t("change")}</span><span className="font-semibold">{formatMoney(paid.change, locale)}</span></div>
              )}
            </div>
          )}
          <DialogFooter className="sm:justify-center">
            {paid && (
              <Button asChild variant="outline">
                <Link href={`/invoices/${paid.invoiceId}`}>{t("viewInvoice")}</Link>
              </Button>
            )}
            <Button
              onClick={() => {
                resetAll();
                if (orderId) router.push("/pos");
              }}
            >
              
              {t("newSale")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
