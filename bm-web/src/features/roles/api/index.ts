import { api } from "@/lib/api/client";
import type { Role } from "../types";

export const roleApi = {
  list: async () => (await api.get<Role[] | null>("/roles")) ?? [],
  assign: (userId: number, role: string) => api.post<void>(`/users/${userId}/roles`, { role }),
  revoke: (userId: number, role: string) => api.delete<void>(`/users/${userId}/roles/${encodeURIComponent(role)}`),
};
