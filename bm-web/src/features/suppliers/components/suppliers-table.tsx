"use client";
import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { DataTable } from "@/components/data-table/data-table";
import { ErrorState } from "@/components/layout/error-state";
import { useSuppliers } from "../hooks";
import type { Supplier } from "../types";
import { SupplierFormDialog } from "./supplier-form-dialog";

export function SuppliersTable() {
  const t = useTranslations("suppliers");
  const { data = [], isLoading, error, refetch } = useSuppliers();
  const columns = React.useMemo<ColumnDef<Supplier>[]>(
    () => [
      { accessorKey: "name", header: t("name"), cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
      { accessorKey: "taxCode", header: t("taxCode"), cell: ({ row }) => <span className="font-mono text-xs">{row.original.taxCode || "—"}</span> },
      { accessorKey: "phone", header: t("phone") },
      { accessorKey: "email", header: t("email") },
      { accessorKey: "address", header: t("address"), cell: ({ row }) => <span className="line-clamp-1 max-w-56">{row.original.address || "—"}</span> },
    ],
    [t],
  );
  if (error) return <ErrorState error={error} onRetry={() => refetch()} notImplementedOn404 />;
  return <DataTable columns={columns} data={data} isLoading={isLoading} searchPlaceholder={t("search")} emptyMessage={t("empty")} toolbar={<SupplierFormDialog />} />;
}
