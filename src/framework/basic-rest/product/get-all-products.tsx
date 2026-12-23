import { QueryOptionsType, ProductListPage } from "@framework/types";
import { API_ENDPOINTS } from "@framework/utils/api-endpoints";
import http from "@framework/utils/http";
import { isPriceSort, toApiSort } from "@framework/utils/product-sort";
import { useUI } from "@contexts/ui.context";
import { adaptProductList } from "@framework/utils/adapt";
import { useInfiniteQuery } from "@tanstack/react-query";
import { usePriceAudienceKey } from "@contexts/auth/auth-context";
export type PaginatedProduct = ProductListPage;

/** Tuỳ chọn danh sách sản phẩm: `text`/`sort_by` có thể là mảng khi lấy thẳng từ `router.query`. */
type ProductListOptions = Omit<QueryOptionsType, "text"> & {
  text?: string | string[];
  sort_by?: string | string[];
  locale?: string;
};

const fetchProducts = async ({
  pageParam = 1,
  queryKey,
  token,
}: {
  pageParam?: unknown;
  queryKey: readonly unknown[];
  token?: string | null;
}) => {
  // queryKey luôn dựng là [API_ENDPOINTS.PRODUCTS, options, audience] (useProductsQuery + các prefetch SSR).
  const [_url, options] = queryKey as [string, ProductListOptions];
  const { slug, text, sort_by, ...restOptions } = options;
  const apiSort = toApiSort(sort_by);
  const normalizedSlug = Array.isArray(slug) ? slug.join("/") : slug;
  // BE lọc từ khoá qua `search` (ProductController@list → applySearch trên
  // name/slug/sku), KHÔNG đọc `text`. Search box redirect `/search?text=...`
  // nên phải map `text` → `search`, nếu không BE bỏ qua → trả TẤT CẢ product.
  const normalizedSearch = Array.isArray(text) ? text[0] : text;
  const params = {
    ...restOptions,
    page: pageParam,
    locale: options.locale || "en",
    card: 1, // admin-vgd: chế độ grid card (bỏ load variant nặng)
    // KHÔNG gửi `in_stock_only` (user chốt 2026-10-05): SP hết hàng vẫn hiện, thẻ gắn tag
    // "Hết hàng" theo `in_stock` của BE.
    // BE lọc category qua `category_slug` (ProductFilterBuilder), KHÔNG đọc `slug`.
    // Trước đây gửi `slug` → BE bỏ qua → category page trả TẤT CẢ product.
    ...(normalizedSlug ? { category_slug: normalizedSlug } : {}),
    ...(normalizedSearch ? { search: normalizedSearch } : {}),
    // BE đọc `sort` (không phải `sort_by`) — map ở product-sort.ts.
    ...(apiSort ? { sort: apiSort } : {}),
  };
  const { data } = await http.get(API_ENDPOINTS.PRODUCTS, {
    params,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return adaptProductList(data);
};

const useProductsQuery = (options: QueryOptionsType) => {
  const { isAuthorized } = useUI();
  const normalizedSlug = Array.isArray(options.slug)
    ? options.slug.join("/")
    : options.slug;

  // Khách không xem được giá: link cũ `sort_by=low-high|high-low` coi như mặc định
  // (không gửi sort giá). Cùng cờ `isAuthorized` với việc hiện giá trên thẻ.
  const { sort_by, ...restOptions } = options as QueryOptionsType & {
    sort_by?: string | string[];
  };
  const stableOptions = {
    ...restOptions,
    ...(sort_by && (isAuthorized || !isPriceSort(sort_by)) ? { sort_by } : {}),
    slug: normalizedSlug,
  };

  // Mảnh khoá định danh — bắt buộc với mọi query mang giá, xem
  // `usePriceAudienceKey`. Chính query này là chỗ triệu chứng lộ ra:
  // 8 sản phẩm đầu (trang 1, SSR) kẹt "Loading price…" còn từ sản phẩm thứ 9
  // (trang 2, fetch lúc cuộn) có giá.
  const audience = usePriceAudienceKey();

  return useInfiniteQuery<PaginatedProduct, Error>({
    queryKey: [API_ENDPOINTS.PRODUCTS, stableOptions, audience],
    queryFn: fetchProducts,
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const currentPage = lastPage.current_page ?? 1;
      const totalPages = lastPage.last_page ?? 1;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: true,
  });
};

export { useProductsQuery, fetchProducts };
