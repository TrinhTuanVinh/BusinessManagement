"use client";
import { useQuery } from "@tanstack/react-query";
import { debtApi } from "../api";

export const useReceivables = () => useQuery({ queryKey: ["debts", "receivables"], queryFn: debtApi.receivables });
export const usePayables = () => useQuery({ queryKey: ["debts", "payables"], queryFn: debtApi.payables });
