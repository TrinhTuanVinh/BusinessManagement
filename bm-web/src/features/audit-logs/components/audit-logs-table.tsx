"use client";
import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useLocale, useTranslations } from "next-intl";
import { Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DataTable } from "@/components/data-table/data-table";
import { ErrorState } from "@/components/layout/error-state";
import { formatDate } from "@/lib/format";
import { useAuditLogs } from "../hooks";
import type { AuditLog } from "../types";

const json = (v: unknown) => (v === null || v === undefined ? "—" : JSON.stringify(v, null, 2));

export function AuditLogsTable() {
  const t = useTranslations("audit");
  const locale = useLocale();
  const { data = [], isLoading, error, refetch } = useAuditLogs();
  const [selected, setSelected] = React.useState<AuditLog | null>(null);

  const columns = React.useMemo<ColumnDef<AuditLog>[]>(
    () => [
      { accessorKey: "createdAt", header: t("time"), cell: ({ row }) => formatDate(row.original.createdAt, locale, "dd/MM/yyyy HH:mm:ss") },
      { accessorKey: "userName", header: t("user") },
      { accessorKey: "action", header: t("action"), cell: ({ row }) => <Badge variant={row.original.action === "delete" ? "destructive" : "primary"}>{t.has(`actions.${row.original.action}`) ? t(`actions.${row.original.action}`) : row.original.action}</Badge> },
      { id: "entity", header: t("entity"), accessorFn: (l) => `${l.entity}${l.entityId ? ` #${l.entityId}` : ""}`, cell: ({ row }) => <span className="font-mono text-xs">{row.original.entity}{row.original.entityId ? ` #${row.original.entityId}` : ""}</span> },
      { accessorKey: "ip", header: "IP", cell: ({ row }) => <span className="font-mono text-xs">{row.original.ip}</span> },
      { accessorKey: "requestId", header: t("requestId"), cell: ({ row }) => <span className="font-mono text-xs">{row.original.requestId}</span> },
      {
        id: "actions",
        header: () => <span className="sr-only">{t("details")}</span>,
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex justify-end">
            <Button variant="ghost" size="sm" onClick={() => setSelected(row.original)}><Eye />{t("details")}</Button>
          </div>
        ),
      },
    ],
    [t, locale],
  );

  if (error) return <ErrorState error={error} onRetry={() => refetch()} notImplementedOn404 />;
  return (
    <>
      <DataTable columns={columns} data={data} isLoading={isLoading} searchPlaceholder={t("search")} emptyMessage={t("empty")} />
      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("detailTitle")}</DialogTitle>
            <DialogDescription>{selected && `${selected.userName} · ${selected.action} · ${selected.entity}`}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-xs font-semibold text-muted-foreground">{t("oldValue")}</p>
              <pre className="max-h-64 overflow-auto rounded-md bg-muted p-3 text-xs">{json(selected?.oldValue)}</pre>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold text-muted-foreground">{t("newValue")}</p>
              <pre className="max-h-64 overflow-auto rounded-md bg-muted p-3 text-xs">{json(selected?.newValue)}</pre>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
