"use client";
import { useQuery } from "@tanstack/react-query";
import { reportApi } from "../api";

export const useReportSummary = () => useQuery({ queryKey: ["reports", "summary"], queryFn: reportApi.summary });
