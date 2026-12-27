"use client";
import { useLocale, useTranslations } from "next-intl";
import { AlertTriangle, ArrowDownLeft, ArrowUpRight, CircleDollarSign, Receipt, TrendingUp, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/layout/error-state";
import { formatMoney, formatNumber } from "@/lib/format";
import { useReportSummary } from "../hooks";
import { BarChart } from "./bar-chart";

function compact(v: number, locale: string) {
  return new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US", { notation: "compact", maximumFractionDigits: 1 }).format(v);
}

function Kpi({ icon: Icon, label, value, tone }: { icon: LucideIcon; label: string; value: string; tone?: "bad" | "good" }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary"><Icon className="size-5" /></span>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className={`truncate text-xl font-semibold ${tone === "bad" ? "text-destructive" : tone === "good" ? "text-success" : ""}`}>{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function ReportsOverview() {
  const t = useTranslations("reports");
  const locale = useLocale();
  const { data, isLoading, error, refetch } = useReportSummary();

  if (error) return <ErrorState error={error} onRetry={() => refetch()} notImplementedOn404 />;
  if (isLoading || !data) return <div className="grid gap-4"><Skeleton className="h-24 w-full" /><Skeleton className="h-72 w-full" /></div>;

  const { sales, inventory, finance } = data;
  const m = (v: number) => formatMoney(v, locale);

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Kpi icon={CircleDollarSign} label={t("revenue")} value={m(finance.revenue)} />
        <Kpi icon={Receipt} label={t("expense")} value={m(finance.expense)} />
        <Kpi icon={TrendingUp} label={t("profit")} value={m(finance.profit)} tone={finance.profit >= 0 ? "good" : "bad"} />
        <Kpi icon={ArrowDownLeft} label={t("receivable")} value={m(finance.receivable)} />
        <Kpi icon={ArrowUpRight} label={t("payable")} value={m(finance.payable)} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>{t("revenueByMonth")}</CardTitle>
            <CardDescription>{t("revenueByMonthDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <BarChart
              data={sales.byMonth.map((x) => ({ label: x.month.slice(5) + "/" + x.month.slice(2, 4), value: x.revenue }))}
              formatValue={(v) => compact(v, locale)}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>{t("salesSummary")}</CardTitle></CardHeader>
          <CardContent className="grid gap-3 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">{t("orders")}</span><span className="font-medium">{formatNumber(sales.orderCount, locale)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">{t("avgOrder")}</span><span className="font-medium">{m(sales.averageOrderValue)}</span></div>
            <div className="flex justify-between border-t pt-3"><span className="text-muted-foreground">{t("inventoryValue")}</span><span className="font-medium">{m(inventory.totalValue)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">{t("units")}</span><span className="font-medium">{formatNumber(inventory.totalUnits, locale)}</span></div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>{t("topProducts")}</CardTitle></CardHeader>
          <CardContent>
            <ol className="divide-y">
              {sales.topProducts.map((p, i) => (
                <li key={p.productId} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="min-w-0 truncate"><span className="mr-2 text-muted-foreground">{i + 1}.</span><span className="font-medium">{p.name}</span> <span className="text-xs text-muted-foreground">×{p.quantity}</span></span>
                  <span className="font-medium">{m(p.revenue)}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>{t("topCustomers")}</CardTitle></CardHeader>
          <CardContent>
            <ol className="divide-y">
              {sales.topCustomers.map((c, i) => (
                <li key={c.customerId} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="min-w-0 truncate"><span className="mr-2 text-muted-foreground">{i + 1}.</span><span className="font-medium">{c.name}</span> <span className="text-xs text-muted-foreground">({c.orders})</span></span>
                  <span className="font-medium">{m(c.revenue)}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>{t("lowStock")}</CardTitle></CardHeader>
          <CardContent>
            {inventory.lowStock.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("stockOk")}</p>
            ) : (
              <ul className="divide-y">
                {inventory.lowStock.map((p) => (
                  <li key={p.productId} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span className="min-w-0 truncate font-medium">{p.name}</span>
                    <Badge variant="warning"><AlertTriangle className="size-3" />{p.quantity} / {p.minStockLevel}</Badge>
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
