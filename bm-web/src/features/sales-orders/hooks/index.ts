"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { salesOrderApi } from "../api";
import { productKeys } from "@/features/products/hooks";

export const orderKeys = {
  all: ["sales-orders"] as const,
  detail: (id: number) => ["sales-orders", id] as const,
};

export const useSalesOrders = () => useQuery({ queryKey: orderKeys.all, queryFn: salesOrderApi.list });

export const useSalesOrder = (id: number) =>
  useQuery({ queryKey: orderKeys.detail(id), queryFn: () => salesOrderApi.get(id), enabled: Number.isFinite(id) });

export function useCreateSalesOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: salesOrderApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: orderKeys.all });
      qc.invalidateQueries({ queryKey: productKeys.all });
    },
  });
}
