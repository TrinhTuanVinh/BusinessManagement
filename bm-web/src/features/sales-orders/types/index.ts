import type { PagedResponse } from "@/lib/api/pagination";

export type OrderStatus = "Pending" | "Confirmed" | "Cancelled";

export interface OrderSummary {
  id: string;
  customerId: string;
  status: OrderStatus;
  total: number;
  itemCount: number;
  createdAt: string;
}

export interface SalesOrder {
  id: string;
  customerId: string;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  voucherCode: string | null;
  total: number;
  createdAt: string;
  updatedAt: string | null;
  items: { productId: string; quantity: number; unitPrice: number; lineTotal: number }[];
}

export interface CreateSalesOrderInput {
  customerId: string;
  items: { productId: string; quantity: number }[];
  voucherCode?: string;
}

export interface OrderListParams {
  page: number;
  pageSize: number;
  status?: OrderStatus;
  sort?: string;
}

export type OrderListResponse = PagedResponse<OrderSummary>;
