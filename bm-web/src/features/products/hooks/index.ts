"use client";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { productApi } from "../api";
import type { ProductListParams, ProductUpdateInput } from "../types";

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

function useProductMutation<T>(mutationFn: (v: T) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => qc.invalidateQueries({ queryKey: productKeys.all }) });
}
export const useCreateProduct = () => useProductMutation(productApi.create);
export const useUpdateProduct = () =>
  useProductMutation(({ id, values }: { id: string; values: ProductUpdateInput }) => productApi.update(id, values));
export const useDeleteProduct = () => useProductMutation(productApi.remove);
