import { PageParams } from "@/lib/api/pagination";

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;        
  stock: number;
  createdAt: string;
  updatedAt: string | null;
}

export interface ProductListParams extends PageParams {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
}

export interface ProductCreateInput {
  name: string;
  sku: string;
  price: number;
  stock_qty: number;
}

export interface ImportResult {
  total: number;
  success: number;
  failed: number;
  errors: string[];
}
