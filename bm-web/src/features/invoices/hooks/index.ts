"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { invoiceApi } from "../api";

export const invoiceKeys = { detail: (id: number) => ["invoices", id] as const };

export const useInvoice = (id: number) =>
  useQuery({ queryKey: invoiceKeys.detail(id), queryFn: () => invoiceApi.get(id), enabled: Number.isFinite(id) });

export const useCreateInvoice = () => useMutation({ mutationFn: invoiceApi.create });

export function useRecordPayment(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { amount: string; method: string }) => invoiceApi.pay(id, v),
    onSuccess: () => qc.invalidateQueries({ queryKey: invoiceKeys.detail(id) }),
  });
}
