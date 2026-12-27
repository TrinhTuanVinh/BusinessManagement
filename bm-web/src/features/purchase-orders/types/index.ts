export interface PurchaseOrderItem {
  id: number;
  purchaseOrderId: number;
  productId: number;
  quantity: number;
  unitCost: string;
  subTotal: string;
}
export interface PurchaseOrder {
  id: number;
  supplierId: number;
  warehouseId: number;
  status: "draft" | "received" | string;
  total: string;
  createdAt: string;
  receivedAt: string | null;
  items: PurchaseOrderItem[];
}
export interface CreatePurchaseOrderInput {
  supplierId: number;
  warehouseId: number;
  items: { productId: number; quantity: number; unitCost: number }[];
}
