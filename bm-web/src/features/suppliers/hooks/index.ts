"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supplierApi } from "../api";

export const supplierKeys = { all: ["suppliers"] as const };
export const useSuppliers = () => useQuery({ queryKey: supplierKeys.all, queryFn: supplierApi.list });

export function useCreateSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: supplierApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: supplierKeys.all }),
  });
}
