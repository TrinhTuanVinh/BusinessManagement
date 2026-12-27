import type { Invoice } from "@/features/invoices/types";
import type { SalesOrder } from "@/features/sales-orders/types";

export interface CartLine {
  productId: number;
  quantity: number;
}

export interface PosPayload {
  customerId: number;
  items: CartLine[];
}

export interface CheckoutResult {
  order: SalesOrder;
  invoice: Invoice;
}

/** Kết quả hiển thị ở hộp thoại "thanh toán thành công". */
export interface PaidSummary {
  orderId: number;
  invoiceId: number;
  total: string;
  method: string;
  change: number;
}
