"use client";
import { QueryClient, useMutation, useQueryClient } from "@tanstack/react-query";
import { posApi } from "../api";
import type { PosPayload } from "../types";
import { productKeys } from "@/features/products/hooks";
import { orderKeys } from "@/features/sales-orders/hooks";

/** Đơn thay đổi ảnh hưởng tồn kho, công nợ, báo cáo, thông báo... */
function invalidateAfterOrderChange(qc: QueryClient, orderId?: number) {
  qc.invalidateQueries({ queryKey: orderKeys.all });
  if (orderId) qc.invalidateQueries({ queryKey: orderKeys.detail(orderId) });
  qc.invalidateQueries({ queryKey: productKeys.all });
  for (const k of ["inventory", "debts", "reports", "notifications", "invoices"]) qc.invalidateQueries({ queryKey: [k] });
}

export function useSaveDraft() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number | null; payload: PosPayload }) => posApi.saveDraft(id, payload),
    onSuccess: (order) => invalidateAfterOrderChange(qc, order.id),
  });
}

export function useCheckout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, payload, method }: { orderId: number | null; payload: PosPayload; method: string }) =>
      posApi.checkout(orderId, payload, method),
    onSettled: (_data, _err, vars) => invalidateAfterOrderChange(qc, vars.orderId ?? undefined),
  });
}
