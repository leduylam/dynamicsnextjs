import type { DehydratedState, QueryClient } from "@tanstack/react-query";

/**
 * Back / Forward về trang danh sách: Pages Router chạy lại `getServerSideProps` và trả `dehydratedState`
 * chỉ có TRANG 1; `HydrationBoundary` coi bản SSR mới hơn (`dataUpdatedAt`) nên đè infinite query đang có
 * nhiều trang ⇒ lưới co về 8 thẻ. Bỏ khỏi state các query infinite mà cache client đã có NHIỀU trang hơn
 * cho cùng khoá (khoá đã gồm lọc / sắp xếp / locale / audience nên đổi tổ hợp vẫn hydrate bình thường).
 * Lần tải đầu (cache rỗng) và query khác loại giữ nguyên ⇒ SSR + SEO không đổi.
 */
export function keepDeeperCache(
  state: DehydratedState | undefined,
  queryClient: QueryClient,
): DehydratedState | undefined {
  if (!state) return state;
  const cache = queryClient.getQueryCache();
  const queries = state.queries.filter((q) => {
    const incoming = (q.state.data as { pages?: unknown[] } | undefined)?.pages;
    if (!Array.isArray(incoming)) return true;
    const existing = cache.find({ queryKey: q.queryKey, exact: true })?.state
      .data as { pages?: unknown[] } | undefined;
    return !(
      Array.isArray(existing?.pages) && existing.pages.length > incoming.length
    );
  });
  return queries.length === state.queries.length
    ? state
    : { ...state, queries };
}
