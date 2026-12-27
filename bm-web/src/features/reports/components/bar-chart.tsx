"use client";
import { cn } from "@/lib/utils";

/** Biểu đồ cột đơn giản bằng CSS (không cần thêm thư viện chart). */
export function BarChart({
  data,
  formatValue,
  className,
}: {
  data: { label: string; value: number }[];
  formatValue: (v: number) => string;
  className?: string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className={cn("flex h-56 items-end gap-3", className)} role="img" aria-label={data.map((d) => `${d.label}: ${formatValue(d.value)}`).join(", ")}>
      {data.map((d, i) => {
        const last = i === data.length - 1;
        return (
          <div key={d.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
            <span className="text-[11px] text-muted-foreground">{formatValue(d.value)}</span>
            <div
              className={cn("w-full max-w-14 rounded-t-md transition-[height]", last ? "bg-primary" : "bg-primary/35")}
              style={{ height: `${Math.max((d.value / max) * 100, 2)}%` }}
            />
            <span className="text-xs font-medium">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}
