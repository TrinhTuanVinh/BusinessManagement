"use client";
import { useQuery } from "@tanstack/react-query";
import { organizationApi } from "../api";

export const useBranches = () => useQuery({ queryKey: ["branches"], queryFn: organizationApi.branches });
export const useEmployees = () => useQuery({ queryKey: ["employees"], queryFn: organizationApi.employees });
