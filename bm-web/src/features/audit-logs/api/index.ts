import { api } from "@/lib/api/client";
import type { AuditLog } from "../types";

// Endpoint dự kiến: GET /api/audit-logs (ghi log bằng middleware phía backend)
export const auditLogApi = { list: async () => (await api.get<AuditLog[] | null>("/audit-logs")) ?? [] };
