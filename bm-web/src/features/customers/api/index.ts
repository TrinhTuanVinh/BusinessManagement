import { api } from "@/lib/api/client";
import { toQueryString, type PagedResponse } from "@/lib/api/pagination";
import type { Customer, CustomerInput, CustomerListParams } from "../types";

export const customerApi = {
  list: (p: CustomerListParams) => api.get<PagedResponse<Customer>>(`/customers?${toQueryString({ ...p })}`),
  get: (id: string) => api.get<Customer>(`/customers/${id}`),
  create: (v: CustomerInput) => api.post<Customer>("/customers", v),
  update: (id: string, v: CustomerInput) => api.put<Customer>(`/customers/${id}`, v),
  setActive: (id: string, active: boolean) => api.post<Customer>(`/customers/${id}/${active ? "activate" : "deactivate"}`),
};
