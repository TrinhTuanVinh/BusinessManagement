import { api } from "@/lib/api/client";
import type { Invoice, Payment } from "../types";

export const invoiceApi = {
  get: (id: number) => api.get<Invoice>(`/invoices/${id}`),
  create: (sales_order_id: number) => api.post<Invoice>("/invoices", { sales_order_id }),
  pay: (id: number, v: { amount: string; method: string }) => api.post<Payment>(`/invoices/${id}/payments`, v),
};
