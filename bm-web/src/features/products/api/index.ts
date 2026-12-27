import { api } from "@/lib/api/client";
import type { ImportResult, Product, ProductCreateInput, ProductListParams } from "../types";
import { PagedResponse, toQueryString } from "@/lib/api/pagination";

export const productApi = {
  list: (p: ProductListParams) => api.get<PagedResponse<Product>>(`/products?${toQueryString({ ...p })}`),
  get: (id: number) => api.get<Product>(`/products/${id}`),
  create: (v: ProductCreateInput) => api.post<Product>("/products", v),
  sell: (id: number, qty: number) => api.post<{ message: string }>(`/products/${id}/sell`, { qty }),
  increaseStock: (id: number, qty: number) => api.post<Product>(`/products/${id}/increase-stock`, { qty }),
  import: (items: ProductCreateInput[]) => api.post<ImportResult>("/products/import", items),
};
