export const PAYMENT_METHODS = ["cash", "bank_transfer", "card"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface Payment {
  id: number;
  invoice_id: number;
  amount: string;
  method: string;
  created_at: string;
}

export interface Invoice {
  id: number;
  sales_order_id: number;
  customer_id: number;
  total_amount: string;
  paid_amount: string;
  status: string; // unpaid | partial | paid
  created_at: string;
  updated_at: string;
  payments?: Payment[];
}
