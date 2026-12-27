"use client";
import { useQuery } from "@tanstack/react-query";
import { inventoryApi } from "../api";

export const inventoryKeys = {
  warehouses: ["warehouses"] as const,
  stock: ["inventory", "stock"] as const,
  movements: ["inventory", "movements"] as const,
};
export const useWarehouses = () => useQuery({ queryKey: inventoryKeys.warehouses, queryFn: inventoryApi.warehouses });
export const useStock = () => useQuery({ queryKey: inventoryKeys.stock, queryFn: inventoryApi.stock });
export const useMovements = () => useQuery({ queryKey: inventoryKeys.movements, queryFn: inventoryApi.movements });
