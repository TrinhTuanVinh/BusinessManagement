"use client";
import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { Pencil, Power } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useApiErrorToast } from "@/lib/use-api-error";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table/data-table";
import { ErrorState } from "@/components/layout/error-state";
import { paramToSorting, sortingToParam, type SortMap } from "@/lib/api/pagination";
import { usePageParams } from "@/lib/use-page-params";
import { useCustomersPage, useSetCustomerActive } from "../hooks";
import type { Customer } from "../types";
import { CustomerFormDialog } from "./customer-form-dialog";
import { useServerTable } from "@/lib/use-server-table";

// Cột FE -> khóa sort BE chấp nhận (name | email | createdAt). Cột không có ở đây phải tắt sort.
const SORT_MAP: SortMap = { fullName: "name", email: "email" };

export function CustomersTable() {
  const t = useTranslations("customers");
  const { query, serverProps } = useServerTable(SORT_MAP);
  const { data, isLoading, isFetching, error, refetch } = useCustomersPage(query);
  const { mutate: setActive } = useSetCustomerActive();
  const onError = useApiErrorToast();
  const [editing, setEditing] = React.useState<Customer | null>(null);

  const columns = React.useMemo<ColumnDef<Customer>[]>(
    () => [
      { accessorKey: "fullName", header: t("name"), cell: ({ row }) => <span className="font-medium">{row.original.fullName}</span> },
      { accessorKey: "phone", header: t("phone"), enableSorting: false, cell: ({ row }) => row.original.phone ?? "—" },
      { accessorKey: "email", header: t("email") },
      {
        accessorKey: "address",
        header: t("address"),
        enableSorting: false,
        cell: ({ row }) => <span className="line-clamp-1 max-w-56">{row.original.address || "—"}</span>,
      },
      {
        accessorKey: "isActive",
        header: t("state"),
        enableSorting: false,
        cell: ({ row }) => <Badge variant={row.original.isActive ? "success" : "default"}>{t(row.original.isActive ? "active" : "inactive")}</Badge>,
      },
      {
        id: "actions",
        header: () => <span className="sr-only">{t("actions")}</span>,
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex justify-end">
            <Button variant="ghost" size="sm" onClick={() => setEditing(row.original)}>
              <Pencil />
              {t("edit")}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setActive({ id: row.original.id, active: !row.original.isActive }, { onError })}>
              <Power />
              {t(row.original.isActive ? "deactivate" : "activate")}
            </Button>
          </div>
        ),
      },
    ],
    [t, setActive, onError],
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
        toolbar={<CustomerFormDialog />}
        server={serverProps(data)}
      />

      <CustomerFormDialog customer={editing} open={!!editing} onOpenChange={(o) => !o && setEditing(null)} />
    </>
  );
}