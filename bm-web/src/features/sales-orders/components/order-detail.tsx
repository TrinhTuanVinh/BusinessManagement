"use client";
import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft, Loader2, ReceiptText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ErrorState } from "@/components/layout/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Link, useRouter } from "@/i18n/navigation";
import { ApiError } from "@/lib/api/errors";
import { formatDate, formatMoney } from "@/lib/format";
import { useApiErrorToast } from "@/lib/use-api-error";
import { useCustomers } from "@/features/customers/hooks";
import { useCreateInvoice } from "@/features/invoices/hooks";
import { useProducts } from "@/features/products/hooks";
import { useSalesOrder } from "../hooks";

export function OrderDetail({ id }: { id: number }) {
  const t = useTranslations("orders");
  const locale = useLocale();
  const router = useRouter();
  const onError = useApiErrorToast();
  const { data: order, isLoading, error, refetch } = useSalesOrder(id);
  const { data: customers } = useCustomers();
  const { data: products } = useProducts();
  const createInvoice = useCreateInvoice();

  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (isLoading || !order) return <Skeleton className="h-64 w-full" />;

  const customer = customers?.find((c) => c.id === order.customerId);
  const productName = (pid: number) => products?.find((p) => p.id === pid)?.name ?? `#${pid}`;

  return (
    <>
      <PageHeader
        title={t("detailTitle", { id: order.id })}
        description={formatDate(order.createdAt, locale)}
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/sales-orders">
                <ArrowLeft />
                {t("back")}
              </Link>
            </Button>
            <Button
              disabled={createInvoice.isPending}
              onClick={() =>
                createInvoice.mutate(order.id, {
                  onSuccess: (inv) => {
                    toast.success(t("invoiceCreated"));
                    router.push(`/invoices/${inv.id}`);
                  },
                  onError: (err) =>
                    err instanceof ApiError && err.status === 409 ? toast.error(t("invoiceExists")) : onError(err),
                })
              }
            >
              {createInvoice.isPending ? <Loader2 className="animate-spin" /> : <ReceiptText />}
              {t("createInvoice")}
            </Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <Card>
          <CardHeader>
            <CardTitle>{t("items")}</CardTitle>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>{t("product")}</TableHead>
                  <TableHead className="text-right">{t("quantity")}</TableHead>
                  <TableHead className="text-right">{t("unitPrice")}</TableHead>
                  <TableHead className="text-right">{t("subTotal")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(order.items ?? []).map((it) => (
                  <TableRow key={it.id}>
                    <TableCell className="font-medium">{productName(it.productId)}</TableCell>
                    <TableCell className="text-right">{it.quantity}</TableCell>
                    <TableCell className="text-right">{formatMoney(it.unitPrice, locale)}</TableCell>
                    <TableCell className="text-right">{formatMoney(it.subTotal, locale)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>{t("summary")}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">{t("status")}</span>
              <StatusBadge status={order.status} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">{t("customer")}</span>
              <span className="font-medium">{customer?.fullName ?? `#${order.customerId}`}</span>
            </div>
            <div className="flex items-center justify-between border-t pt-3">
              <span className="text-muted-foreground">{t("total")}</span>
              <span className="text-xl font-semibold">{formatMoney(order.total, locale)}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
