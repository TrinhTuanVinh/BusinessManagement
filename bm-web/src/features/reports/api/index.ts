import { api } from "@/lib/api/client";
import type { ReportSummary } from "../types";

// Endpoint dự kiến: GET /api/reports/summary (nên tổng hợp bằng SQL aggregation / materialized view phía backend)
export const reportApi = { summary: () => api.get<ReportSummary>("/reports/summary") };
