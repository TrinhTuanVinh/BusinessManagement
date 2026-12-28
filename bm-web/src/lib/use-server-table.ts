"use client";
import * as React from "react";
import type { ServerTableProps } from "@/components/data-table/data-table";
import { paramToSorting, sortingToParam, type SortMap } from "@/lib/api/pagination";
import { usePageParams } from "@/lib/use-page-params";

/**
 * Nối URL <-> query <-> DataTable. `sortMap` PHẢI là hằng số ở ngoài component
 * (nếu tạo mới mỗi lần render thì useMemo bên dưới vô nghĩa).
 */
export function useServerTable(sortMap: SortMap, defaultPageSize = 20) {
  const p = usePageParams(defaultPageSize);
  const sorting = React.useMemo(() => paramToSorting(p.sort, sortMap), [p.sort, sortMap]);

  /** Truyền vào hook query của feature: useXxxPage({ ...query, ...filterRiêng }) */
  const query = { page: p.page, pageSize: p.pageSize, search: p.search, sort: p.sort };

  /** Truyền vào <DataTable server={serverProps(data)} /> */
  const serverProps = (meta?: { totalCount: number; totalPage: number }): ServerTableProps => ({
    page: p.page,
    pageSize: p.pageSize,
    totalCount: meta?.totalCount ?? 0,
    totalPage: meta?.totalPage ?? 0,
    sorting,
    search: p.search,
    onPageChange: p.setPage,
    onSortingChange: (s) => p.setSort(sortingToParam(s, sortMap)),
    onSearchChange: p.setSearch,
  });

  return { query, serverProps };
}