export interface Supplier {
  id: number;
  name: string;
  phone: string;
  email: string;
  address: string;
  taxCode: string;
}
export type SupplierInput = Omit<Supplier, "id">;
