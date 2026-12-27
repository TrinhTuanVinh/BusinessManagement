"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { purchaseOrderApi } from "../api";
import { productKeys } from "@/features/products/hooks";
import { inventoryKeys } from "@/features/inventory/hooks";

export const poKeys = { all: ["purchase-orders"] as const };
export const usePurchaseOrders = () => useQuery({ queryKey: poKeys.all, queryFn: purchaseOrderApi.list });

export const useCreatePurchaseOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: purchaseOrderApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: poKeys.all }),
  });
};

/** Nhập kho: tăng tồn kho, sinh công nợ phải trả -> làm mới các cache liên quan. */
export const useReceivePurchaseOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: purchaseOrderApi.receive,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: poKeys.all });
      qc.invalidateQueries({ queryKey: productKeys.all });
      qc.invalidateQueries({ queryKey: ["inventory"] });
      qc.invalidateQueries({ queryKey: ["debts"] });
      qc.invalidateQueries({ queryKey: inventoryKeys.warehouses });
    },
  });
};
