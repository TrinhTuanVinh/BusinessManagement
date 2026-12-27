"use client";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ErrorState } from "@/components/layout/error-state";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Link } from "@/i18n/navigation";
import { ApiError } from "@/lib/api/errors";
import { formatDate, formatMoney, toNumber } from "@/lib/format";
import { useInvoice } from "../hooks";
import { PaymentDialog } from "./payment-dialog";

export function InvoiceDetail({ id }: { id: number }) {
  const t = useTranslations("invoices");
  const locale = useLocale();
  const { data: inv, isLoading, error, refetch } = useInvoice(id);

  if (error instanceof ApiError && error.status === 404)
    return <ErrorState error={new ApiError(404, t("notFound"))} />;
  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (isLoading || !inv) return <Skeleton className="h-64 w-full" />;

  const total = toNumber(inv.total_amount);
  const paid = toNumber(inv.paid_amount);
  const remaining = Math.max(total - paid, 0);
  const pct = total > 0 ? Math.min((paid / total) * 100, 100) : 0;

  return (
    <>
      <PageHeader
        title={t("detailTitle", { id: inv.id })}
        description={formatDate(inv.created_at, locale)}
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/invoices">
                <ArrowLeft />
                {t("back")}
              </Link>
            </Button>
            <PaymentDialog invoiceId={inv.id} remaining={remaining} />
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <Card>
          <CardHeader>
            <CardTitle>{t("payments")}</CardTitle>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>{t("paidAt")}</TableHead>
                  <TableHead>{t("method")}</TableHead>
                  <TableHead className="text-right">{t("amount")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(inv.payments ?? []).length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                      {t("noPayments")}
                    </TableCell>
                  </TableRow>
                ) : (
                  inv.payments!.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>{formatDate(p.created_at, locale)}</TableCell>
                      <TableCell>{t.has(`methods.${p.method}`) ? t(`methods.${p.method}`) : p.method}</TableCell>
                      <TableCell className="text-right font-medium">{formatMoney(p.amount, locale)}</TableCell>
                    </TableRow>
                  ))
                )}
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
              <StatusBadge status={inv.status} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">{t("order")}</span>
              <Link href={`/sales-orders/${inv.sales_order_id}`} className="font-medium text-primary hover:underline">
                #{inv.sales_order_id}
              </Link>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full bg-success transition-[width]" style={{ width: `${pct}%` }} />
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("total")}</span>
              <span>{formatMoney(total, locale)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("paid")}</span>
              <span className="text-success">{formatMoney(paid, locale)}</span>
            </div>
            <div className="flex justify-between border-t pt-3">
              <span className="text-muted-foreground">{t("remainingLabel")}</span>
              <span className="text-lg font-semibold">{formatMoney(remaining, locale)}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
