import { api } from "@/lib/api/client";
import type { Branch, Employee } from "../types";

// Endpoint dự kiến: GET /api/branches, GET /api/employees
export const organizationApi = {
  branches: async () => (await api.get<Branch[] | null>("/branches")) ?? [],
  employees: async () => (await api.get<Employee[] | null>("/employees")) ?? [],
};
