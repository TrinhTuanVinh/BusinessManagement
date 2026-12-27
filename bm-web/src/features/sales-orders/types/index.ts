export interface SalesOrderItem {
  id: number;
  salesOrderId: number;
  productId: number;
  quantity: number;
  unitPrice: string; // decimal -> string
  subTotal: string;
}

export interface SalesOrder {
  id: number;
  customerId: string;
  status: string; // 'pending' | ... (cột VARCHAR(20), chưa ràng buộc)
  total: string;
  createdAt: string;
  updatedAt: string;
  items: SalesOrderItem[] | null;
}

export interface CreateSalesOrderInput {
  customerId: number;
  items: { productId: number; quantity: number }[];
}


export interface OrderListResponse {
  items: SalesOrder[];
}
