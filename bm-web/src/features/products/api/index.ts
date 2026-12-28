import { api } from "@/lib/api/client";
import { toQueryString, type PagedResponse } from "@/lib/api/pagination";
import type { Product, ProductCreateInput, ProductListParams, ProductUpdateInput } from "../types";

export const productApi = {
  list: (p: ProductListParams) => api.get<PagedResponse<Product>>(`/products?${toQueryString({ ...p })}`),
  create: (v: ProductCreateInput) => api.post<Product>("/products", v),
  update: (id: string, v: ProductUpdateInput) => api.put<Product>(`/products/${id}`, v),
  remove: (id: string) => api.delete<void>(`/products/${id}`),
};
