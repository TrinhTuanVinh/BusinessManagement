export interface ReportSummary {
  sales: {
    revenue: number;
    orderCount: number;
    averageOrderValue: number;
    byMonth: { month: string; revenue: number; orders: number }[];
    topProducts: { productId: number; name: string; quantity: number; revenue: number }[];
    topCustomers: { customerId: number; name: string; orders: number; revenue: number }[];
  };
  inventory: {
    totalValue: number;
    totalUnits: number;
    lowStock: { productId: number; name: string; sku: string; quantity: number; minStockLevel: number }[];
  };
  finance: { revenue: number; expense: number; profit: number; receivable: number; payable: number };
}
