"use client";
import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { AlertTriangle, Boxes, FileText, Users, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { Link } from "@/i18n/navigation";
import { ApiError } from "@/lib/api/errors";
import { formatDate, formatMoney, formatNumber } from "@/lib/format";
import { useCustomers } from "@/features/customers/hooks";
import { useProducts } from "@/features/products/hooks";
import { useSalesOrders } from "@/features/sales-orders/hooks";

function Kpi({
  icon: Icon,
  label,
  value,
  loading,
  denied,
  tone = "default",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  loading: boolean;
  denied: boolean;
  tone?: "default" | "warning";
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <span className={`flex size-11 items-center justify-center rounded-lg ${tone === "warning" ? "bg-warning-soft text-warning" : "bg-accent text-primary"}`}>
          <Icon className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          {loading ? <Skeleton className="mt-1 h-7 w-24" /> : <p className="truncate text-2xl font-semibold">{denied ? "—" : value}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

const isDenied = (e: unknown) => e instanceof ApiError && e.status === 403;

export function DashboardOverview() {
  const t = useTranslations("dashboard");
  const locale = useLocale();
  const products = useProducts();
  const customers = useCustomers();
  const orders = useSalesOrders({ page: 1, pageSize: 5, sort: "-createdAt" });
  const lowStock = (products.data ?? []).filter((p) => p.stock <= 5);
  const recent = orders.data?.items ?? [];
  const nameOf = new Map((customers.data ?? []).map((c) => [c.id, c.fullName]));

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Kpi icon={FileText} label={t("orders")} value={formatNumber(orders.data?.totalCount ?? 0, locale)} loading={orders.isLoading} denied={isDenied(orders.error)} />
        <Kpi icon={Boxes} label={t("lowStock")} value={formatNumber(lowStock.length, locale)} loading={products.isLoading} denied={isDenied(products.error)} tone={lowStock.length ? "warning" : "default"} />
        <Kpi icon={Users} label={t("customers")} value={formatNumber(customers.data?.length ?? 0, locale)} loading={customers.isLoading} denied={isDenied(customers.error)} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("lowStockTitle")}</CardTitle>
            <CardDescription>{t("lowStockDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            {products.isLoading ? (
              <Skeleton className="h-24 w-full" />
            ) : isDenied(products.error) ? (
              <p className="text-sm text-muted-foreground">{t("noAccess")}</p>
            ) : lowStock.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("allGood")}</p>
            ) : (
              <ul className="divide-y">
                {lowStock.slice(0, 6).map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{p.name}</p>
                      <p className="font-mono text-xs text-muted-foreground">{p.category}</p>
                    </div>
                    <Badge variant="warning">
                      <AlertTriangle className="size-3" />
                      {p.stock}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("recentOrders")}</CardTitle>
            <CardDescription>{t("recentOrdersDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            {orders.isLoading ? (
              <Skeleton className="h-24 w-full" />
            ) : isDenied(orders.error) ? (
              <p className="text-sm text-muted-foreground">{t("noAccess")}</p>
            ) : recent.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("noOrders")}</p>
            ) : (
              <ul className="divide-y">
                {recent.map((o) => (
                  <li key={o.id}>
                    <Link href={`/sales-orders/${o.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-primary">
                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          #{o.id.slice(-8)} · {nameOf.get(o.customerId) ?? `#${o.customerId.slice(-8)}`}
                        </p>
                        <p className="text-xs text-muted-foreground">{formatDate(o.createdAt, locale)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={o.status} />
                        <span className="font-medium">{formatMoney(o.total, locale)}</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
