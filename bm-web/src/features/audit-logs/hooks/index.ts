"use client";
import { useQuery } from "@tanstack/react-query";
import { auditLogApi } from "../api";

export const useAuditLogs = () => useQuery({ queryKey: ["audit-logs"], queryFn: auditLogApi.list });
