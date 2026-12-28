import { api } from "@/lib/api/client";
import { toQueryString } from "@/lib/api/pagination";
import type { CreateSalesOrderInput, OrderListParams, OrderListResponse, SalesOrder } from "../types";

export const salesOrderApi = {
  list: (p: OrderListParams) => api.get<OrderListResponse>(`/orders?${toQueryString({ ...p })}`),
  get: (id: string) => api.get<SalesOrder>(`/orders/${id}`),
  create: (v: CreateSalesOrderInput) => api.post<SalesOrder>("/orders", v),
  cancel: (id: string) => api.post<SalesOrder>(`/orders/${id}/cancel`),
};
