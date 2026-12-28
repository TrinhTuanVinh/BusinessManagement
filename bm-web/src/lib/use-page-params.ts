"use client";
import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";

const MAX_PAGE_SIZE = 100; // BE: [Range(1, 100)]

export function usePageParams(defaultPageSize = 20) {
    const sp = useSearchParams();
    const pathname = usePathname();   // của next-intl: đã bỏ tiền tố locale
    const router = useRouter();       // của next-intl: tự giữ locale

    const page = Math.max(1, Number(sp.get("page")) || 1);
    const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, Number(sp.get("pageSize")) || defaultPageSize));
    const search = sp.get("search") ?? "";
    const sort = sp.get("sort") ?? undefined;

    function update(patch: Record<string, string | undefined>) {
        const next = new URLSearchParams(sp.toString());
        for (const [k, v] of Object.entries(patch)) {
            if (v) next.set(k, v);
            else next.delete(k);
        }
        const qs = next.toString();
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }

    return {
        page,
        pageSize,
        search,
        sort,
        setPage: (p: number) => update({ page: p > 1 ? String(p) : undefined }),
        // Đổi từ khóa hoặc sắp xếp thì kết quả khác hẳn -> luôn quay về trang 1
        setSearch: (s: string) => update({ search: s || undefined, page: undefined }),
        setSort: (s: string | undefined) => update({ sort: s, page: undefined }),
    };
}