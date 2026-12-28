"use client";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { productKeys } from "@/features/products/hooks";
import { salesOrderApi } from "../api";
import type { OrderListParams } from "../types";

export const orderKeys = {
  all: ["sales-orders"] as const,
  list: (p: OrderListParams) => ["sales-orders", "list", p] as const,
  detail: (id: string) => ["sales-orders", "detail", id] as const,
};

export const useSalesOrders = (p: OrderListParams) =>
  useQuery({ queryKey: orderKeys.list(p), queryFn: () => salesOrderApi.list(p), placeholderData: keepPreviousData });

export const useSalesOrder = (id: string) =>
  useQuery({ queryKey: orderKeys.detail(id), queryFn: () => salesOrderApi.get(id) });

// Tạo và huỷ đơn đều làm đổi tồn kho nên làm mới cả sản phẩm
function useOrderMutation<T>(mutationFn: (v: T) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: orderKeys.all });
      qc.invalidateQueries({ queryKey: productKeys.all });
    },
  });
}
export const useCreateSalesOrder = () => useOrderMutation(salesOrderApi.create);
export const useCancelSalesOrder = () => useOrderMutation(salesOrderApi.cancel);
