"use client";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { customerApi } from "../api";
import type { CustomerInput, CustomerListParams } from "../types";

export const customerKeys = {
  all: ["customers"] as const,
  list: (p: CustomerListParams) => [...customerKeys.all, "list", p] as const,
  lookup: () => [...customerKeys.all, "lookup"] as const,
};

/** Cho trang danh sách: phân trang, tìm kiếm, sắp xếp ở server */
export const useCustomersPage = (params: CustomerListParams) =>
  useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => customerApi.list(params),
    placeholderData: keepPreviousData,
  });

/**
 * TẠM THỜI cho POS / dropdown: chỉ lấy 100 khách đầu tiên (BE giới hạn PageSize tối đa 100).
 * Với 10.001 khách thì cần ô chọn khách có tìm kiếm qua API; đó là việc sau.
 */
export const useCustomers = () =>
  useQuery({
    queryKey: customerKeys.lookup(),
    queryFn: async () => (await customerApi.list({ page: 1, pageSize: 100 })).items,
  });

export function useCreateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: customerApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: customerKeys.all }),
  });
}

export function useUpdateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: CustomerInput }) => customerApi.update(id, values),
    onSuccess: () => qc.invalidateQueries({ queryKey: customerKeys.all }),
  });
}

export function useSetCustomerActive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => customerApi.setActive(id, active),
    onSuccess: () => qc.invalidateQueries({ queryKey: customerKeys.all }),
  });
}
