import { api } from "@/lib/api/client";
import type { Invoice, Payment } from "@/features/invoices/types";
import type { SalesOrder } from "@/features/sales-orders/types";
import type { CheckoutResult, PosPayload } from "../types";

/** Lỗi khi thanh toán dở dang: cho biết đã tạo được đơn/hóa đơn nào để điều hướng khôi phục. */
export class CheckoutError extends Error {
  constructor(
    public stage: "order" | "invoice" | "payment",
    public orderId: number | null,
    public invoiceId: number | null,
    public original: unknown,
  ) {
    super(original instanceof Error ? original.message : "checkout failed");
    this.name = "CheckoutError";
  }
}

export const posApi = {
  /**
   * Lưu nháp. Endpoint dự kiến (backend Go chưa có):
   *   POST /api/salesorders/drafts   -> tạo nháp, KHÔNG trừ kho
   *   PUT  /api/salesorders/:id      -> cập nhật đơn nháp
   * Cố ý không dùng POST /salesorders vì API thật sẽ tạo đơn pending và trừ kho ngay.
   */
  saveDraft: (id: number | null, payload: PosPayload) =>
    id ? api.put<SalesOrder>(`/salesorders/${id}`, payload) : api.post<SalesOrder>("/salesorders/drafts", payload),

  /**
   * Thanh toán và hoàn tất đơn:
   *  - đơn mới:        POST /salesorders (API thật)
   *  - đơn nháp có sẵn: PUT /salesorders/:id -> POST /salesorders/:id/confirm (dự kiến)
   *  - sau đó:         POST /invoices -> POST /invoices/:id/payments (API thật)
   */
  async checkout(orderId: number | null, payload: PosPayload, method: string): Promise<CheckoutResult> {
    let order: SalesOrder;
    try {
      if (orderId) {
        await api.put<SalesOrder>(`/salesorders/${orderId}`, payload);
        order = await api.post<SalesOrder>(`/salesorders/${orderId}/confirm`);
      } else {
        order = await api.post<SalesOrder>("/salesorders", payload);
      }
    } catch (e) {
      throw new CheckoutError("order", null, null, e);
    }

    let invoice: Invoice;
    try {
      invoice = await api.post<Invoice>("/invoices", { sales_order_id: order.id });
    } catch (e) {
      throw new CheckoutError("invoice", order.id, null, e);
    }

    try {
      await api.post<Payment>(`/invoices/${invoice.id}/payments`, { amount: order.total, method });
    } catch (e) {
      throw new CheckoutError("payment", order.id, invoice.id, e);
    }
    return { order, invoice };
  },
};
