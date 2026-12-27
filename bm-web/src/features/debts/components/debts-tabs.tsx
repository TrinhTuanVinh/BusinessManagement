"use client";
import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useLocale, useTranslations } from "next-intl";
import { AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable } from "@/components/data-table/data-table";
import { ErrorState } from "@/components/layout/error-state";
import { StatusBadge } from "@/components/status-badge";
import { Link } from "@/i18n/navigation";
import { formatDate, formatMoney, toNumber } from "@/lib/format";
import { usePayables, useReceivables } from "../hooks";
import type { Payable, Receivable } from "../types";

type Debt = Receivable | Payable;
const remaining = (d: Debt) => Math.max(toNumber(d.amount) - toNumber(d.paid), 0);
const isOverdue = (d: Debt) => d.status !== "paid" && new Date(d.dueDate).getTime() < Date.now();

function Summary({ rows }: { rows: Debt[] }) {
  const t = useTranslations("debts");
  const locale = useLocale();
  const total = rows.reduce((s, d) => s + remaining(d), 0);
  const overdue = rows.filter(isOverdue).reduce((s, d) => s + remaining(d), 0);
  return (
    <div className="mb-4 grid gap-4 sm:grid-cols-2">
      <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">{t("totalOutstanding")}</p><p className="text-2xl font-semibold">{formatMoney(total, locale)}</p></CardContent></Card>
      <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">{t("overdueAmount")}</p><p className={`text-2xl font-semibold ${overdue ? "text-destructive" : ""}`}>{formatMoney(overdue, locale)}</p></CardContent></Card>
    </div>
  );
}

function useCommonColumns(): ColumnDef<Debt>[] {
  const t = useTranslations("debts");
  const locale = useLocale();
  return React.useMemo<ColumnDef<Debt>[]>(
    () => [
      { accessorKey: "amount", header: t("amount"), sortingFn: (a, b) => toNumber(a.original.amount) - toNumber(b.original.amount), cell: ({ row }) => formatMoney(row.original.amount, locale) },
      { accessorKey: "paid", header: t("paid"), cell: ({ row }) => <span className="text-success">{formatMoney(row.original.paid, locale)}</span> },
      { id: "remaining", header: t("remaining"), accessorFn: remaining, cell: ({ row }) => <span className="font-semibold">{formatMoney(remaining(row.original), locale)}</span> },
      {
        accessorKey: "dueDate",
        header: t("dueDate"),
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <span>{formatDate(row.original.dueDate, locale, "dd/MM/yyyy")}</span>
            {isOverdue(row.original) && <Badge variant="destructive"><AlertTriangle className="size-3" />{t("overdue")}</Badge>}
          </div>
        ),
      },
      { accessorKey: "status", header: t("status"), cell: ({ row }) => <StatusBadge status={row.original.status} /> },
    ],
    [t, locale],
  );
}

function ReceivablesTable() {
  const t = useTranslations("debts");
  const { data = [], isLoading, error, refetch } = useReceivables();
  const common = useCommonColumns();
  const columns = React.useMemo<ColumnDef<Receivable, any>[]>(
    () => [
      { accessorKey: "customerName", header: t("customer"), cell: ({ row }) => <span className="font-medium">{row.original.customerName}</span> },
      {
        accessorKey: "invoiceId",
        header: t("invoice"),
        cell: ({ row }) => <Link href={`/invoices/${row.original.invoiceId}`} className="font-mono text-xs text-primary hover:underline">INV#{row.original.invoiceId}</Link>,
      },
      ...(common as ColumnDef<Receivable, any>[]),
    ],
    [t, common],
  );
  if (error) return <ErrorState error={error} onRetry={() => refetch()} notImplementedOn404 />;
  return (
    <>
      <Summary rows={data} />
      <DataTable columns={columns} data={data} isLoading={isLoading} searchPlaceholder={t("searchReceivables")} emptyMessage={t("empty")} />
    </>
  );
}

function PayablesTable() {
  const t = useTranslations("debts");
  const { data = [], isLoading, error, refetch } = usePayables();
  const common = useCommonColumns();
  const columns = React.useMemo<ColumnDef<Payable, any>[]>(
    () => [
      { accessorKey: "supplierName", header: t("supplier"), cell: ({ row }) => <span className="font-medium">{row.original.supplierName}</span> },
      { accessorKey: "purchaseOrderId", header: t("purchaseOrder"), cell: ({ row }) => <span className="font-mono text-xs">PO#{row.original.purchaseOrderId}</span> },
      ...(common as ColumnDef<Payable, any>[]),
    ],
    [t, common],
  );
  if (error) return <ErrorState error={error} onRetry={() => refetch()} notImplementedOn404 />;
  return (
    <>
      <Summary rows={data} />
      <DataTable columns={columns} data={data} isLoading={isLoading} searchPlaceholder={t("searchPayables")} emptyMessage={t("empty")} />
    </>
  );
}

export function DebtsTabs() {
  const t = useTranslations("debts");
  return (
    <Tabs defaultValue="receivables">
      <TabsList>
        <TabsTrigger value="receivables">{t("tabReceivables")}</TabsTrigger>
        <TabsTrigger value="payables">{t("tabPayables")}</TabsTrigger>
      </TabsList>
      <TabsContent value="receivables"><ReceivablesTable /></TabsContent>
      <TabsContent value="payables"><PayablesTable /></TabsContent>
    </Tabs>
  );
}
