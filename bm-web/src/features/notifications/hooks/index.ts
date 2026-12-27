"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationApi } from "../api";

const key = ["notifications"] as const;
export const useNotifications = () => useQuery({ queryKey: key, queryFn: notificationApi.list });

export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: notificationApi.markRead, onSuccess: () => qc.invalidateQueries({ queryKey: key }) });
}
export function useMarkAllRead() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: notificationApi.markAllRead, onSuccess: () => qc.invalidateQueries({ queryKey: key }) });
}
