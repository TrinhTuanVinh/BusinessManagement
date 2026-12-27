export interface Receivable {
  id: number;
  invoiceId: number;
  customerId: number;
  customerName: string;
  amount: string;
  paid: string;
  dueDate: string;
  status: "unpaid" | "partial" | "paid" | string;
}
export interface Payable {
  id: number;
  purchaseOrderId: number;
  supplierId: number;
  supplierName: string;
  amount: string;
  paid: string;
  dueDate: string;
  status: "unpaid" | "partial" | "paid" | string;
}
