"use client";
import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useLocale, useTranslations } from "next-intl";
import { PackageCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table/data-table";
import { ErrorState } from "@/components/layout/error-state";
import { StatusBadge } from "@/components/status-badge";
import { ApiError } from "@/lib/api/errors";
import { formatDate, formatMoney, toNumber } from "@/lib/format";
import { useApiErrorToast } from "@/lib/use-api-error";
import { useSuppliers } from "@/features/suppliers/hooks";
import { useWarehouses } from "@/features/inventory/hooks";
import { usePurchaseOrders, useReceivePurchaseOrder } from "../hooks";
import type { PurchaseOrder } from "../types";
import { PurchaseOrderFormDialog } from "./purchase-order-form-dialog";

export function PurchaseOrdersTable() {
  const t = useTranslations("purchase");
  const locale = useLocale();
  const onError = useApiErrorToast();
  const { data = [], isLoading, error, refetch } = usePurchaseOrders();
  const { data: suppliers } = useSuppliers();
  const { data: warehouses } = useWarehouses();
  const receive = useReceivePurchaseOrder();
  const sName = React.useMemo(() => new Map((suppliers ?? []).map((s) => [s.id, s.name])), [suppliers]);
  const wName = React.useMemo(() => new Map((warehouses ?? []).map((w) => [w.id, w.name])), [warehouses]);

  const columns = React.useMemo<ColumnDef<PurchaseOrder>[]>(
    () => [
      { accessorKey: "id", header: t("code"), cell: ({ row }) => <span className="font-mono text-xs">PO#{row.original.id}</span> },
      { id: "supplier", header: t("supplier"), accessorFn: (o) => sName.get(o.supplierId) ?? `#${o.supplierId}` },
      { id: "warehouse", header: t("warehouse"), accessorFn: (o) => wName.get(o.warehouseId) ?? `#${o.warehouseId}` },
      { id: "items", header: t("itemCount"), accessorFn: (o) => o.items?.length ?? 0 },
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
        cell: ({ row }) =>
          row.original.status === "draft" ? (
            <div className="flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                disabled={receive.isPending}
                onClick={() =>
                  receive.mutate(row.original.id, {
                    onSuccess: () => toast.success(t("received")),
                    onError: (err) => (err instanceof ApiError && err.status === 409 ? toast.error(t("alreadyReceived")) : onError(err)),
                  })
                }
              >
                <PackageCheck />
                {t("receive")}
              </Button>
            </div>
          ) : null,
      },
    ],
    [t, locale, sName, wName, receive, onError],
  );

  if (error) return <ErrorState error={error} onRetry={() => refetch()} notImplementedOn404 />;
  return <DataTable columns={columns} data={data} isLoading={isLoading} searchPlaceholder={t("search")} emptyMessage={t("empty")} toolbar={<PurchaseOrderFormDialog />} />;
}
