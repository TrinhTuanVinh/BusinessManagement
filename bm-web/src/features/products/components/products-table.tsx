"use client";
import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useLocale, useTranslations } from "next-intl";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table/data-table";
import { ErrorState } from "@/components/layout/error-state";
import type { SortMap } from "@/lib/api/pagination";
import { formatMoney } from "@/lib/format";
import { useServerTable } from "@/lib/use-server-table";
import { useApiErrorToast } from "@/lib/use-api-error";
import { toast } from "sonner";
import { useDeleteProduct, useProductsPage } from "../hooks";
import type { Product } from "../types";
import { ProductFormDialog } from "./product-form-dialog";

const SORT_MAP: SortMap = { name: "name", price: "price", stock: "stock" };

export function ProductsTable() {
  const t = useTranslations("products");
  const locale = useLocale();
  const { query, serverProps } = useServerTable(SORT_MAP);
  const { data, isLoading, isFetching, error, refetch } = useProductsPage(query);
  const [editing, setEditing] = React.useState<Product | null>(null);
  // Bấm lần một để chọn, lần hai mới xoá
  const [confirmId, setConfirmId] = React.useState<string | null>(null);
  const { mutate: remove } = useDeleteProduct();
  const onError = useApiErrorToast();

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
            <Button variant="ghost" size="sm" onClick={() => setEditing(row.original)}>
              <Pencil />
              {t("edit")}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (confirmId !== row.original.id) return setConfirmId(row.original.id);
                setConfirmId(null);
                remove(row.original.id, { onSuccess: () => toast.success(t("deleted")), onError });
              }}
            >
              <Trash2 />
              {confirmId === row.original.id ? t("confirmDelete") : t("delete")}
            </Button>
          </div>
        ),
      },
    ],
    [t, locale, confirmId, remove, onError],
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
        toolbar={<ProductFormDialog />}
      />
      {editing && <ProductFormDialog key={editing.id} product={editing} onClose={() => setEditing(null)} />}
    </>
  );
}