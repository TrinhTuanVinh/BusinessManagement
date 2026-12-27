import { api } from "@/lib/api/client";
import type { AppNotification } from "../types";

// Endpoint dự kiến: GET /api/notifications, POST /api/notifications/:id/read, POST /api/notifications/read-all
export const notificationApi = {
  list: async () => (await api.get<AppNotification[] | null>("/notifications")) ?? [],
  markRead: (id: number) => api.post<AppNotification>(`/notifications/${id}/read`),
  markAllRead: () => api.post<{ message: string }>("/notifications/read-all"),
};
