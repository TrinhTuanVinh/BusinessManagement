"use client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { roleApi } from "../api";

export const useRoles = () => useQuery({ queryKey: ["roles"], queryFn: roleApi.list });

export const useAssignRole = () =>
  useMutation({ mutationFn: ({ userId, role }: { userId: number; role: string }) => roleApi.assign(userId, role) });

export const useRevokeRole = () =>
  useMutation({ mutationFn: ({ userId, role }: { userId: number; role: string }) => roleApi.revoke(userId, role) });
