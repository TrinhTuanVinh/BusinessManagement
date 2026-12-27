import { api } from "@/lib/api/client";
import type { Payable, Receivable } from "../types";

// Endpoint dự kiến: GET /api/debts/receivables, GET /api/debts/payables
export const debtApi = {
  receivables: async () => (await api.get<Receivable[] | null>("/debts/receivables")) ?? [],
  payables: async () => (await api.get<Payable[] | null>("/debts/payables")) ?? [],
};
