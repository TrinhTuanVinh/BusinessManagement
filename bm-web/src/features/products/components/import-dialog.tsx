"use client";
import * as React from "react";
import { useTranslations } from "next-intl";
import { FileUp, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api/errors";
import { useApiErrorToast } from "@/lib/use-api-error";
import { useImportProducts } from "../hooks";
import type { ImportResult, ProductCreateInput } from "../types";

/** CSV đơn giản: name,sku,price,stock_qty (dòng đầu là tiêu đề, bỏ qua). */
function parseCsv(text: string): ProductCreateInput[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(1)
    .map((line) => {
      const [name, sku, price, stock] = line.split(",").map((s) => s.trim());
      return { name, sku, price: Number(price), stock_qty: Number(stock ?? 0) };
    });
}

function parseInput(text: string): ProductCreateInput[] {
  const trimmed = text.trim();
  if (trimmed.startsWith("[")) return JSON.parse(trimmed);
  return parseCsv(trimmed);
}

export function ImportDialog() {
  const t = useTranslations("products");
  const tc = useTranslations("common");
  const onError = useApiErrorToast();
  const [open, setOpen] = React.useState(false);
  const [text, setText] = React.useState("");
  const [result, setResult] = React.useState<ImportResult | null>(null);
  const [parseError, setParseError] = React.useState(false);
  const importMutation = useImportProducts();

  const submit = () => {
    let items: ProductCreateInput[];
    try {
      items = parseInput(text);
      if (!items.length) throw new Error("empty");
    } catch {
      setParseError(true);
      return;
    }
    setParseError(false);
    importMutation.mutate(items, {
      onSuccess: (r) => {
        setResult(r);
        toast[r.failed ? "warning" : "success"](t("importDone", { success: r.success, failed: r.failed }));
      },
      onError: (err) => {
        // API trả 400 kèm body {total, success, failed, errors} khi toàn bộ lỗi
        onError(err instanceof ApiError ? new ApiError(err.status, t("importAllFailed")) : err);
      },
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) {
          setText("");
          setResult(null);
          setParseError(false);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          <FileUp />
          {t("import")}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{t("importTitle")}</DialogTitle>
          <DialogDescription>{t("importDesc")}</DialogDescription>
        </DialogHeader>

        <input
          type="file"
          accept=".csv,.json,text/csv,application/json"
          aria-label={t("chooseFile")}
          className="text-sm file:mr-3 file:cursor-pointer file:rounded-md file:border file:bg-card file:px-3 file:py-1.5 file:text-sm"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) setText(await f.text());
          }}
        />
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={"name,sku,price,stock_qty\nÁo thun,AT-001,150000,40"}
          className="min-h-40 font-mono text-xs"
          aria-label={t("importTitle")}
        />
        {parseError && (
          <p role="alert" className="text-sm text-destructive">
            {t("importParseError")}
          </p>
        )}
        {result && (
          <div className="rounded-md border bg-muted/50 p-3 text-sm">
            <p>{t("importDone", { success: result.success, failed: result.failed })}</p>
            {result.errors?.length > 0 && (
              <ul className="mt-2 max-h-28 list-disc space-y-0.5 overflow-y-auto pl-5 text-xs text-destructive">
                {result.errors.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            )}
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {tc("close")}
          </Button>
          <Button onClick={submit} disabled={importMutation.isPending || !text.trim()}>
            {importMutation.isPending && <Loader2 className="animate-spin" />}
            {t("import")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
