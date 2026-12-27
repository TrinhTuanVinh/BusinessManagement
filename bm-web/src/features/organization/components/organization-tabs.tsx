"use client";
import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable } from "@/components/data-table/data-table";
import { ErrorState } from "@/components/layout/error-state";
import { useBranches, useEmployees } from "../hooks";
import type { Branch, Employee } from "../types";

function BranchesTable() {
  const t = useTranslations("organization");
  const { data = [], isLoading, error, refetch } = useBranches();
  const columns = React.useMemo<ColumnDef<Branch>[]>(
    () => [
      { accessorKey: "name", header: t("branchName"), cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
      { accessorKey: "address", header: t("address") },
      { accessorKey: "phone", header: t("phone") },
    ],
    [t],
  );
  if (error) return <ErrorState error={error} onRetry={() => refetch()} notImplementedOn404 />;
  return <DataTable columns={columns} data={data} isLoading={isLoading} searchPlaceholder={t("searchBranches")} />;
}

function EmployeesTable() {
  const t = useTranslations("organization");
  const { data = [], isLoading, error, refetch } = useEmployees();
  const { data: branches } = useBranches();
  const bName = React.useMemo(() => new Map((branches ?? []).map((b) => [b.id, b.name])), [branches]);
  const columns = React.useMemo<ColumnDef<Employee>[]>(
    () => [
      { accessorKey: "name", header: t("employeeName"), cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
      { accessorKey: "email", header: t("email") },
      { accessorKey: "role", header: t("role"), cell: ({ row }) => <Badge variant="primary">{row.original.role}</Badge> },
      { id: "branch", header: t("branch"), accessorFn: (e) => bName.get(e.branchId) ?? `#${e.branchId}` },
      {
        accessorKey: "status",
        header: t("status"),
        cell: ({ row }) => <Badge variant={row.original.status === "active" ? "success" : "default"}>{t.has(`statuses.${row.original.status}`) ? t(`statuses.${row.original.status}`) : row.original.status}</Badge>,
      },
    ],
    [t, bName],
  );
  if (error) return <ErrorState error={error} onRetry={() => refetch()} notImplementedOn404 />;
  return <DataTable columns={columns} data={data} isLoading={isLoading} searchPlaceholder={t("searchEmployees")} />;
}

export function OrganizationTabs() {
  const t = useTranslations("organization");
  return (
    <Tabs defaultValue="branches">
      <TabsList>
        <TabsTrigger value="branches">{t("tabBranches")}</TabsTrigger>
        <TabsTrigger value="employees">{t("tabEmployees")}</TabsTrigger>
      </TabsList>
      <TabsContent value="branches"><BranchesTable /></TabsContent>
      <TabsContent value="employees"><EmployeesTable /></TabsContent>
    </Tabs>
  );
}
