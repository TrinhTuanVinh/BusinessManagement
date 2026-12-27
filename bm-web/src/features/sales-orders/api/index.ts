import { api } from "@/lib/api/client";
import type { CreateSalesOrderInput, OrderListResponse, SalesOrder } from "../types";

export const salesOrderApi = {
  list: async () => {
    const response = await api.get<OrderListResponse>("/orders");
    return response.items ?? [];
  },
  get: (id: number) => api.get<SalesOrder>(`/orders/${id}`),
  create: (v: CreateSalesOrderInput) => api.post<SalesOrder>("/orders", v),
};
