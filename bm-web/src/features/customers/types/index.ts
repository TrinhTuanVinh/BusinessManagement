import type { PageParams } from "@/lib/api/pagination";

export interface Customer {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  address: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

/** Khớp CustomerRequest của BE: FullName, Email bắt buộc; Phone, Address tùy chọn */
export type CustomerInput = Pick<Customer, "fullName" | "email" | "phone" | "address">;

export interface CustomerListParams extends PageParams {
  isActive?: boolean;
}