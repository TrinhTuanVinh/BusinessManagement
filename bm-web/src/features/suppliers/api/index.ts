import { api } from "@/lib/api/client";
import type { Supplier, SupplierInput } from "../types";

// Endpoint dự kiến (backend Go chưa có): GET/POST /api/suppliers
export const supplierApi = {
  list: async () => (await api.get<Supplier[] | null>("/suppliers")) ?? [],
  create: (v: SupplierInput) => api.post<Supplier>("/suppliers", v),
};
