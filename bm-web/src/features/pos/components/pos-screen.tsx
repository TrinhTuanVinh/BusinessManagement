"use client";
import * as React from "react";
import { useTranslations } from "next-intl";
import { ListOrdered } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/layout/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { Link, useRouter } from "@/i18n/navigation";
import { useApiErrorToast } from "@/lib/use-api-error";
import { useCustomers } from "@/features/customers/hooks";
import { useProducts } from "@/features/products/hooks";
import type { Product } from "@/features/products/types";
import { useCreateSalesOrder } from "@/features/sales-orders/hooks";
import { CartPanel } from "./cart-panel";
import { ProductPicker } from "./product-picker";

type CartLine = { productId: string; quantity: number };

export function PosScreen() {
  const t = useTranslations("pos");
  const tv = useTranslations("validation");
  const router = useRouter();
  const onError = useApiErrorToast();
  const productsQ = useProducts();
  const customersQ = useCustomers();
  const create = useCreateSalesOrder();

  const [cart, setCart] = React.useState<CartLine[]>([]);
  const [customerId, setCustomerId] = React.useState("");
  const [voucher, setVoucher] = React.useState("");
  const [errors, setErrors] = React.useState<{ customer?: string; items?: string }>({});

  const products = productsQ.data ?? [];
  const productMap = new Map(products.map((p) => [p.id, p]));
  const inCart = new Map(cart.map((l) => [l.productId, l.quantity]));
  const lines = cart.map((l) => ({ ...l, product: productMap.get(l.productId) }));
  // Tạm tính; giảm giá và tổng cuối do server quyết định
  const subtotal = lines.reduce((s, l) => s + (l.product?.price ?? 0) * l.quantity, 0);

  const setQty = (productId: string, qty: number) => {
    const max = productMap.get(productId)?.stock ?? 1;
    const quantity = Math.min(Math.max(Math.trunc(qty) || 1, 1), max);
    setCart((c) => c.map((l) => (l.productId === productId ? { ...l, quantity } : l)));
  };
  const add = (p: Product) => {
    setErrors((e) => ({ ...e, items: undefined }));
    const line = cart.find((l) => l.productId === p.id);
    if (line) setQty(p.id, line.quantity + 1);
    else if (p.stock > 0) setCart([...cart, { productId: p.id, quantity: 1 }]);
  };

  const submit = () => {
    const next = {
      customer: customerId ? undefined : tv("selectRequired"),
      items: cart.length ? undefined : tv("atLeastOneItem"),
    };
    setErrors(next);
    if (next.customer || next.items) return;
    create.mutate(
      { customerId, items: cart, voucherCode: voucher.trim() || undefined },
      {
        onSuccess: (order) => {
          toast.success(t("orderCreated"));
          router.push(`/sales-orders/${(order as { id: string }).id}`);
        },
        onError,
      },
    );
  };

  return (
    <>
      <PageHeader
        title={t("newOrder")}
        description={t("subtitle")}
        actions={
          <Button asChild variant="outline">
            <Link href="/sales-orders">
              <ListOrdered />
              {t("orderList")}
            </Link>
          </Button>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[1fr_26rem]">
        {productsQ.error ? (
          <ErrorState error={productsQ.error} onRetry={() => productsQ.refetch()} />
        ) : (
          <ProductPicker products={products} inCart={inCart} isLoading={productsQ.isLoading} onAdd={add} />
        )}
        <div className="lg:sticky lg:top-20 lg:self-start">
          <CartPanel
            lines={lines}
            customers={(customersQ.data ?? []).filter((c) => c.isActive)}
            customerId={customerId}
            onCustomerChange={(id) => {
              setCustomerId(id);
              setErrors((e) => ({ ...e, customer: undefined }));
            }}
            voucher={voucher}
            onVoucherChange={setVoucher}
            subtotal={subtotal}
            errors={errors}
            onQty={setQty}
            onRemove={(id) => setCart((c) => c.filter((l) => l.productId !== id))}
            onClear={() => setCart([])}
            onSubmit={submit}
            pending={create.isPending}
          />
        </div>
      </div>
    </>
  );
}
