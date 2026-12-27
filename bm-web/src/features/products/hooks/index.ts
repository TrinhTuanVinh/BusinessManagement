"use client";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { productApi } from "../api";
import { ProductListParams } from "../types";

export const productKeys = {
  all: ["products"] as const,
  list: (p: ProductListParams) => [...productKeys.all, "list", p] as const,
  lookup: () => [...productKeys.all, "lookup"] as const,
};
export const useProducts = () =>
  useQuery({
    queryKey: productKeys.lookup(),
    queryFn: async () => (await productApi.list({ page: 1, pageSize: 100 })).items,
  });
  
export const useProductsPage = (p: ProductListParams) =>
  useQuery({ queryKey: productKeys.list(p), queryFn: () => productApi.list(p), placeholderData: keepPreviousData });

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: productApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: productKeys.all }),
  });
}

export function useSellProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, qty }: { id: number; qty: number }) => productApi.sell(id, qty),
    onSuccess: () => qc.invalidateQueries({ queryKey: productKeys.all }),
  });
}

export function useIncreaseStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, qty }: { id: number; qty: number }) => productApi.increaseStock(id, qty),
    onSuccess: () => qc.invalidateQueries({ queryKey: productKeys.all }),
  });
}

export function useImportProducts() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: productApi.import,
    onSettled: () => qc.invalidateQueries({ queryKey: productKeys.all }),
  });
}
