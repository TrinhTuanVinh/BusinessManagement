export interface AppNotification {
  id: number;
  /** order_created | low_stock | payment_received | goods_received | ... -> dịch ở UI */
  type: string;
  params: Record<string, string | number>;
  read: boolean;
  createdAt: string;
}
