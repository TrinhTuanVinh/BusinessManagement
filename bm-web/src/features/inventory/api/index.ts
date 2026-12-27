import { api } from "@/lib/api/client";
import type { StockMovement, StockRow, Warehouse } from "../types";

// Endpoint dự kiến: GET /api/warehouses, /api/inventory/stock, /api/inventory/movements
export const inventoryApi = {
  warehouses: async () => (await api.get<Warehouse[] | null>("/warehouses")) ?? [],
  stock: async () => (await api.get<StockRow[] | null>("/inventory/stock")) ?? [],
  movements: async () => (await api.get<StockMovement[] | null>("/inventory/movements")) ?? [],
};
