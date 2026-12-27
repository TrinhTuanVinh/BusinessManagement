"use client";
import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useLocale, useTranslations } from "next-intl";
import { ArrowDownToLine, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table/data-table";
import { ErrorState } from "@/components/layout/error-state";
import type { SortMap } from "@/lib/api/pagination";
import { formatMoney } from "@/lib/format";
import { useServerTable } from "@/lib/use-server-table";
import { useProductsPage } from "../hooks";
import type { Product } from "../types";
import { ImportDialog } from "./import-dialog";
import { ProductFormDialog } from "./product-form-dialog";
import { StockDialog } from "./stock-dialog";

type StockMode = React.ComponentProps<typeof StockDialog>["mode"];

const SORT_MAP: SortMap = { name: "name", price: "price", stock: "stock" };

export function ProductsTable() {
  const t = useTranslations("products");
  const locale = useLocale();
  const { query, serverProps } = useServerTable(SORT_MAP);
  const { data, isLoading, isFetching, error, refetch } = useProductsPage(query);
  const [target, setTarget] = React.useState<{ product: Product; mode: StockMode } | null>(null);

  const columns = React.useMemo<ColumnDef<Product>[]>(
    () => [
      { accessorKey: "name", header: t("name"), cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
      { accessorKey: "category", header: t("category"), enableSorting: false },
      { accessorKey: "price", header: t("price"), cell: ({ row }) => formatMoney(row.original.price, locale) },
      { accessorKey: "stock", header: t("stockQty") },
      {
        id: "actions",
        header: () => <span className="sr-only">{t("actions")}</span>,
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex justify-end gap-1">
            <Button variant="ghost" size="sm" onClick={() => setTarget({ product: row.original, mode: "increase" })}>
              <ArrowDownToLine />
              {t("increase")}
            </Button>
            <Button variant="ghost" size="sm" disabled={row.original.stock === 0} onClick={() => setTarget({ product: row.original, mode: "sell" })}>
              <ShoppingCart />
              {t("sell")}
            </Button>
          </div>
        ),
      },
    ],
    [t, locale],
  );

  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;

  return (
    <>
      <DataTable
        columns={columns}
        data={data?.items ?? []}
        isLoading={isLoading}
        isFetching={isFetching}
        searchPlaceholder={t("search")}
        emptyMessage={t("empty")}
        server={serverProps(data)}
        toolbar={
          <>
            <ImportDialog />
            <ProductFormDialog />
          </>
        }
      />
      <StockDialog key={`${target?.product.id}-${target?.mode}`} product={target?.product ?? null} mode={target?.mode ?? "sell"} onClose={() => setTarget(null)} />
    </>
  );
}