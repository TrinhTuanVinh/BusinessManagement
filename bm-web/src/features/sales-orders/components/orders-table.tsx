"use client";
import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useLocale, useTranslations } from "next-intl";
import { Eye, Pencil, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table/data-table";
import { ErrorState } from "@/components/layout/error-state";
import { StatusBadge } from "@/components/status-badge";
import { Link } from "@/i18n/navigation";
import { formatDate, formatMoney, toNumber } from "@/lib/format";
import { useCustomers } from "@/features/customers/hooks";
import { useSalesOrders } from "../hooks";
import type { SalesOrder } from "../types";
import { OrderFormDialog } from "./order-form-dialog";

export function OrdersTable() {
  const t = useTranslations("orders");
  const locale = useLocale();
  const { data = [], isLoading, error, refetch } = useSalesOrders();
  const { data: customers } = useCustomers(); // có thể 403 nếu thiếu quyền customer:read -> fallback "#id"
  const nameOf = React.useMemo(() => new Map((customers ?? []).map((c) => [c.id, c.fullName])), [customers]);

  const columns = React.useMemo<ColumnDef<SalesOrder>[]>(
    () => [
      { accessorKey: "id", header: t("code"), cell: ({ row }) => <Link href={`/pos/${row.original.id}`} className="font-mono text-xs text-primary hover:underline">#{row.original.id}</Link> },
      {
        id: "customer",
        header: t("customer"),
        accessorFn: (o) => nameOf.get(o.customerId) ?? `#${o.customerId}`,
      },
      { accessorKey: "status", header: t("status"), cell: ({ row }) => <StatusBadge status={row.original.status} /> },
      {
        accessorKey: "total",
        header: t("total"),
        sortingFn: (a, b) => toNumber(a.original.total) - toNumber(b.original.total),
        cell: ({ row }) => <span className="font-medium">{formatMoney(row.original.total, locale)}</span>,
      },
      { accessorKey: "createdAt", header: t("createdAt"), cell: ({ row }) => formatDate(row.original.createdAt, locale) },
      {
        id: "actions",
        header: () => <span className="sr-only">{t("actions")}</span>,
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex justify-end">
            <Button asChild variant="ghost" size="sm">
              <Link href={`/pos/${row.original.id}`}>
                {row.original.status === "draft" ? <Pencil /> : <Eye />}
                {row.original.status === "draft" ? t("editInPos") : t("view")}
              </Link>
            </Button>
          </div>
        ),
      },
    ],
    [t, locale, nameOf],
  );

  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;

  return <DataTable columns={columns} data={data} isLoading={isLoading} searchPlaceholder={t("search")} emptyMessage={t("empty")} toolbar={
        <>
          <Button asChild variant="outline">
            <Link href="/pos">
              <ShoppingCart />
              {t("openPos")}
            </Link>
          </Button>
          <OrderFormDialog />
        </>
      } />;
}
