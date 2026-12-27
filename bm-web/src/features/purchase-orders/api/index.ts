import { api } from "@/lib/api/client";
import type { CreatePurchaseOrderInput, PurchaseOrder } from "../types";

// Endpoint dự kiến: GET/POST /api/purchaseorders, POST /api/purchaseorders/:id/receive
export const purchaseOrderApi = {
  list: async () => (await api.get<PurchaseOrder[] | null>("/purchaseorders")) ?? [],
  create: (v: CreatePurchaseOrderInput) => api.post<PurchaseOrder>("/purchaseorders", v),
  receive: (id: number) => api.post<PurchaseOrder>(`/purchaseorders/${id}/receive`),
};
