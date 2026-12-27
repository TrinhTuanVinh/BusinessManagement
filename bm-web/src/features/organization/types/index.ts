export interface Branch {
  id: number;
  name: string;
  address: string;
  phone: string;
}
export interface Employee {
  id: number;
  name: string;
  email: string;
  role: string;
  branchId: number;
  status: "active" | "inactive" | string;
}
