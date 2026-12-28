"use client";

import * as React from "react";
import {
  ColumnDef,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

/**
 * Chế độ server: BE quyết định phân trang / sắp xếp / tìm kiếm.
 * page là 1-based, khớp BE. totalCount và totalPage lấy thẳng từ response.
 */
export interface ServerTableProps {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPage: number;
  sorting: SortingState;
  search: string;
  onPageChange: (page: number) => void;
  onSortingChange: (sorting: SortingState) => void;
  onSearchChange: (search: string) => void;
}

interface DataTableProps<TData> {
  columns: ColumnDef<TData, any>[];
  data: TData[];
  isLoading?: boolean;
  /** Đang tải lại (vd. chuyển trang mà vẫn giữ dữ liệu cũ): làm mờ bảng thay vì nháy skeleton */
  isFetching?: boolean;
  searchPlaceholder?: string;
  /** Nội dung hiển thị bên phải thanh tìm kiếm (nút thêm, bộ lọc...) */
  toolbar?: React.ReactNode;
  emptyMessage?: string;
  /** Chỉ dùng ở chế độ client. Chế độ server lấy pageSize từ `server.pageSize`. */
  pageSize?: number;
  /** Có prop này = chế độ server. Không có = tự phân trang/sắp xếp/lọc ở client như cũ. */
  server?: ServerTableProps;
  /** Ẩn ô tìm kiếm khi API không hỗ trợ */
  hideSearch?: boolean;
}

const SEARCH_DEBOUNCE_MS = 300;

export function DataTable<TData>({
  columns,
  data,
  isLoading,
  isFetching,
  searchPlaceholder,
  toolbar,
  emptyMessage,
  pageSize = 10,
  server,
  hideSearch,
}: DataTableProps<TData>) {
  const t = useTranslations("common");

  // --- State chỉ dùng ở chế độ client ---
  const [localSorting, setLocalSorting] = React.useState<SortingState>([]);
  const [localFilter, setLocalFilter] = React.useState("");

  // --- Ô tìm kiếm chế độ server: gõ tới đâu hiện tới đó, nhưng chỉ báo cho server sau 300ms ---
  const [searchText, setSearchText] = React.useState(server?.search ?? "");
  const onSearchChangeRef = React.useRef(server?.onSearchChange);
  React.useEffect(() => {
    onSearchChangeRef.current = server?.onSearchChange;
  });
  const serverSearch = server?.search;
  React.useEffect(() => {
    if (serverSearch === undefined || searchText === serverSearch) return;
    const id = setTimeout(() => onSearchChangeRef.current?.(searchText), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [searchText, serverSearch]);

  // --- Nếu trang hiện tại vượt quá tổng số trang (vd. vừa xoá hết dòng của trang cuối): lùi về trang cuối ---
  React.useEffect(() => {
    if (server && !isFetching && server.totalPage > 0 && server.page > server.totalPage) {
      server.onPageChange(server.totalPage);
    }
  }, [server, isFetching]);

  const sorting = server ? server.sorting : localSorting;

  const table = useReactTable({
    data,
    columns,
    state: server
      ? { sorting, pagination: { pageIndex: server.page - 1, pageSize: server.pageSize } } // 1-based -> 0-based
      : { sorting, globalFilter: localFilter },
    onSortingChange: (updater) => {
      const next = typeof updater === "function" ? updater(sorting) : updater;
      if (server) server.onSortingChange(next);
      else setLocalSorting(next);
    },
    onGlobalFilterChange: setLocalFilter,
    getCoreRowModel: getCoreRowModel(),
    // Khi bật các cờ manual*, TanStack bỏ qua 3 hàm dưới nên cứ khai báo cả hai chế độ.
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: !!server,
    manualSorting: !!server,
    manualFiltering: !!server,
    pageCount: server?.totalPage,
    enableMultiSort: false, // BE chỉ nhận một khóa sort
    initialState: { pagination: { pageSize } },
  });

  // --- Một nguồn duy nhất cho phần chân bảng, bất kể chế độ nào ---
  const currentPage = server ? server.page : table.getState().pagination.pageIndex + 1;
  const pageCount = server ? server.totalPage : table.getPageCount();
  const total = server ? server.totalCount : table.getFilteredRowModel().rows.length;
  const goToPage = (p: number) => (server ? server.onPageChange(p) : table.setPageIndex(p - 1));

  return (
    <div className={cn("rounded-lg border bg-card transition-opacity", isFetching && !isLoading && "opacity-60")} aria-busy={isFetching}>
      <div className="flex flex-wrap items-center gap-2 border-b p-3">
        <div className={cn("relative w-full max-w-xs", hideSearch && "hidden")}>
          <Search className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input
            value={server ? searchText : localFilter}
            onChange={(e) => (server ? setSearchText(e.target.value) : setLocalFilter(e.target.value))}
            placeholder={searchPlaceholder ?? t("search")}
            className="pl-8"
            aria-label={t("search")}
          />
        </div>
        <div className="ml-auto flex items-center gap-2">{toolbar}</div>
      </div>

      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((hg) => (
            <TableRow key={hg.id} className="hover:bg-transparent">
              {hg.headers.map((h) => {
                const sortable = h.column.getCanSort();
                const dir = h.column.getIsSorted();
                return (
                  <TableHead key={h.id} aria-sort={dir === "asc" ? "ascending" : dir === "desc" ? "descending" : "none"}>
                    {h.isPlaceholder ? null : sortable ? (
                      <button
                        type="button"
                        className="-ml-1 inline-flex cursor-pointer items-center gap-1 rounded px-1 py-0.5 hover:text-foreground"
                        onClick={h.column.getToggleSortingHandler()}
                      >
                        {flexRender(h.column.columnDef.header, h.getContext())}
                        {dir === "asc" ? (
                          <ArrowUp className="size-3.5" />
                        ) : dir === "desc" ? (
                          <ArrowDown className="size-3.5" />
                        ) : (
                          <ArrowUpDown className="size-3.5 opacity-40" />
                        )}
                      </button>
                    ) : (
                      flexRender(h.column.columnDef.header, h.getContext())
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i} className="hover:bg-transparent">
                {columns.map((_, j) => (
                  <TableCell key={j}>
                    <Skeleton className="h-4 w-full max-w-32" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columns.length} className="h-32 text-center text-muted-foreground">
                {emptyMessage ?? t("noData")}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <div className="flex items-center justify-between gap-2 border-t p-3 text-sm text-muted-foreground">
        <span>{t("rows", { count: total })}</span>
        <div className="flex items-center gap-2">
          <span>{t("pageOf", { page: currentPage, pages: Math.max(pageCount, 1) })}</span>
          <Button variant="outline" size="icon" className="size-8" onClick={() => goToPage(currentPage - 1)} disabled={currentPage <= 1} aria-label={t("previous")}>
            <ChevronLeft />
          </Button>
          <Button variant="outline" size="icon" className="size-8" onClick={() => goToPage(currentPage + 1)} disabled={currentPage >= pageCount} aria-label={t("next")}>
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  );
}