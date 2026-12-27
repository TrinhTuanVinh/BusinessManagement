"use client";
import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useLocale, useTranslations } from "next-intl";
import { AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable } from "@/components/data-table/data-table";
import { ErrorState } from "@/components/layout/error-state";
import { formatDate } from "@/lib/format";
import { useProducts } from "@/features/products/hooks";
import { useMovements, useStock, useWarehouses } from "../hooks";
import type { StockMovement, StockRow } from "../types";

function StockTable() {
  const t = useTranslations("inventory");
  const { data = [], isLoading, error, refetch } = useStock();
  const columns = React.useMemo<ColumnDef<StockRow>[]>(
    () => [
      { accessorKey: "warehouseName", header: t("warehouse") },
      { accessorKey: "sku", header: t("sku"), cell: ({ row }) => <span className="font-mono text-xs">{row.original.sku}</span> },
      { accessorKey: "productName", header: t("product"), cell: ({ row }) => <span className="font-medium">{row.original.productName}</span> },
      {
        accessorKey: "quantity",
        header: t("quantity"),
        cell: ({ row }) => {
          const low = row.original.quantity <= row.original.minStockLevel;
          return (
            <div className="flex items-center gap-2">
              <span>{row.original.quantity}</span>
              {low && <Badge variant="warning"><AlertTriangle className="size-3" />{t("low")}</Badge>}
            </div>
          );
        },
      },
      { accessorKey: "minStockLevel", header: t("minLevel") },
    ],
    [t],
  );
  if (error) return <ErrorState error={error} onRetry={() => refetch()} notImplementedOn404 />;
  return <DataTable columns={columns} data={data} isLoading={isLoading} searchPlaceholder={t("searchStock")} emptyMessage={t("emptyStock")} />;
}

function MovementsTable() {
  const t = useTranslations("inventory");
  const locale = useLocale();
  const { data = [], isLoading, error, refetch } = useMovements();
  const { data: products } = useProducts();
  const { data: warehouses } = useWarehouses();
  const pName = React.useMemo(() => new Map((products ?? []).map((p) => [p.id, p.name])), [products]);
  const wName = React.useMemo(() => new Map((warehouses ?? []).map((w) => [w.id, w.name])), [warehouses]);

  const columns = React.useMemo<ColumnDef<StockMovement>[]>(
    () => [
      { accessorKey: "createdAt", header: t("time"), cell: ({ row }) => formatDate(row.original.createdAt, locale) },
      { id: "product", header: t("product"), accessorFn: (m) => pName.get(m.productId) ?? `#${m.productId}` },
      { id: "warehouse", header: t("warehouse"), accessorFn: (m) => wName.get(m.warehouseId) ?? `#${m.warehouseId}` },
      {
        accessorKey: "type",
        header: t("type"),
        cell: ({ row }) => (
          <Badge variant={row.original.type === "in" ? "success" : row.original.type === "out" ? "warning" : "default"}>
            {t.has(`types.${row.original.type}`) ? t(`types.${row.original.type}`) : row.original.type}
          </Badge>
        ),
      },
      {
        accessorKey: "quantity",
        header: t("quantity"),
        cell: ({ row }) => (
          <span className={row.original.quantity >= 0 ? "font-medium text-success" : "font-medium text-warning"}>
            {row.original.quantity > 0 ? "+" : ""}
            {row.original.quantity}
          </span>
        ),
      },
      { accessorKey: "reference", header: t("reference"), cell: ({ row }) => <span className="font-mono text-xs">{row.original.reference}</span> },
    ],
    [t, locale, pName, wName],
  );
  if (error) return <ErrorState error={error} onRetry={() => refetch()} notImplementedOn404 />;
  return <DataTable columns={columns} data={data} isLoading={isLoading} searchPlaceholder={t("searchMovements")} emptyMessage={t("emptyMovements")} />;
}

export function InventoryTabs() {
  const t = useTranslations("inventory");
  return (
    <Tabs defaultValue="stock">
      <TabsList>
        <TabsTrigger value="stock">{t("tabStock")}</TabsTrigger>
        <TabsTrigger value="movements">{t("tabMovements")}</TabsTrigger>
      </TabsList>
      <TabsContent value="stock"><StockTable /></TabsContent>
      <TabsContent value="movements"><MovementsTable /></TabsContent>
    </Tabs>
  );
}
