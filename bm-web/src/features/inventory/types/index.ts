export interface Warehouse {
  id: number;
  name: string;
  branchId: number;
}
export interface StockRow {
  warehouseId: number;
  warehouseName: string;
  productId: number;
  productName: string;
  sku: string;
  quantity: number;
  minStockLevel: number;
}
export interface StockMovement {
  id: number;
  productId: number;
  warehouseId: number;
  type: "in" | "out" | "adjust" | string;
  quantity: number; // có dấu: + nhập, - xuất
  reference: string;
  createdAt: string;
}
