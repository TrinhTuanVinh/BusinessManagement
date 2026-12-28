import type { SortingState } from "@tanstack/react-table";

/** Khớp response phân trang của BE. `page` là 1-based. */
export interface PagedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPage: number;
}

/** Tham số phân trang chung. Mỗi feature mở rộng thêm filter riêng (isActive, category...). */
export interface PageParams {
  page: number;
  pageSize: number;
  search?: string;
  sort?: string; // "name" (tăng) | "-name" (giảm)
}

/** Bỏ qua giá trị rỗng để URL gọn: ?page=1&pageSize=20 thay vì &search=&isActive= */
export function toQueryString(params: Record<string, string | number | boolean | null | undefined>) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
  }
  return qs.toString();
}

/**
 * Cột FE -> khóa sort BE. BE chỉ nhận một số khóa nhất định, gửi khóa khác sẽ bị 400.
 * Ví dụ cột "fullName" của FE tương ứng sort key "name" của BE.
 */
export type SortMap = Record<string, string>;

/** [{ id: "fullName", desc: true }] -> "-name" */
export function sortingToParam(sorting: SortingState, map: SortMap): string | undefined {
  const s = sorting[0]; // BE chỉ hỗ trợ sắp xếp theo 1 cột
  if (!s || !map[s.id]) return undefined;
  return `${s.desc ? "-" : ""}${map[s.id]}`;
}

/** "-name" -> [{ id: "fullName", desc: true }] (để hiện đúng mũi tên sort khi tải lại trang) */
export function paramToSorting(sort: string | undefined, map: SortMap): SortingState {
  if (!sort) return [];
  const desc = sort.startsWith("-");
  const key = (desc ? sort.slice(1) : sort).toLowerCase();
  const id = Object.keys(map).find((k) => map[k].toLowerCase() === key);
  return id ? [{ id, desc }] : [];
}