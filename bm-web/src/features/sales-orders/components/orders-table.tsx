"use client";
import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useLocale, useTranslations } from "next-intl";
import { Eye, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table/data-table";
import { ErrorState } from "@/components/layout/error-state";
import { StatusBadge } from "@/components/status-badge";
import { Link } from "@/i18n/navigation";
import { formatDate, formatMoney } from "@/lib/format";
import type { SortMap } from "@/lib/api/pagination";
import { useServerTable } from "@/lib/use-server-table";
import { useCustomers } from "@/features/customers/hooks";
import { useSalesOrders } from "../hooks";
import type { OrderSummary } from "../types";

const SORT_MAP: SortMap = { createdAt: "createdAt" };

export function OrdersTable() {
  const t = useTranslations("orders");
  const locale = useLocale();
  const { query, serverProps } = useServerTable(SORT_MAP);
  const { data, isLoading, isFetching, error, refetch } = useSalesOrders({ page: query.page, pageSize: query.pageSize, sort: query.sort });
  const { data: customers } = useCustomers(); // chỉ 100 khách đầu, không thấy thì hiện mã
  const nameOf = React.useMemo(() => new Map((customers ?? []).map((c) => [c.id, c.fullName])), [customers]);

  const columns = React.useMemo<ColumnDef<OrderSummary>[]>(
    () => [
      { accessorKey: "id", header: t("code"), enableSorting: false, cell: ({ row }) => <Link href={`/sales-orders/${row.original.id}`} className="font-mono text-xs text-primary hover:underline">#{row.original.id.slice(-8)}</Link> },
      {
        id: "customer",
        header: t("customer"),
        enableSorting: false,
        accessorFn: (o) => nameOf.get(o.customerId) ?? `#${o.customerId.slice(-8)}`,
      },
      { accessorKey: "status", header: t("status"), enableSorting: false, cell: ({ row }) => <StatusBadge status={row.original.status} /> },
      {
        accessorKey: "total",
        header: t("total"),
        enableSorting: false,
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
              <Link href={`/sales-orders/${row.original.id}`}>
                <Eye />
                {t("view")}
              </Link>
            </Button>
          </div>
        ),
      },
    ],
    [t, locale, nameOf],
  );

  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;

  return (
    <DataTable
      columns={columns}
      data={data?.items ?? []}
      isLoading={isLoading}
      isFetching={isFetching}
      server={serverProps(data)}
      hideSearch
      emptyMessage={t("empty")}
      toolbar={
        <Button asChild>
          <Link href="/pos">
            <ShoppingCart />
            {t("openPos")}
          </Link>
        </Button>
      }
    />
  );
}
