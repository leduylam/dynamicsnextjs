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

/** Dữ liệu trang đầu SSR prefetch coi là tươi ngần này — cùng giá trị ở prefetch và hook để hydrate không bị tải lại. */
export const PRODUCT_LIST_STALE_TIME = 1000 * 60 * 5;

/**
 * Cache danh sách giữ lại sau khi hết người nghe đúng bằng thời gian "tươi": quay lại tổ hợp lọc cũ /
 * Back từ trang chi tiết trong 5 phút thì không gọi lại `/products/list`. Trước đây `gcTime: 0`
 * (b355770, 25/11/2025, bản vá lọc category sai khoá) xoá query ngay khi rời trang — lý do đó đã hết
 * vì khoá dựng bởi `productListQueryKey` đã có slug + locale + audience. Quá 5 phút thì hết tươi
 * lẫn bị dọn, nên bộ nhớ chỉ giữ các tổ hợp lọc vừa xem (mỗi tổ hợp = các trang đã tải thêm).
 */
export const PRODUCT_LIST_GC_TIME = PRODUCT_LIST_STALE_TIME;

/**
 * MỘT nguồn dựng khoá danh sách sản phẩm, cho cả hook client lẫn các prefetch SSR
 * (search, category, collection). `canSortByPrice` = người đã đăng nhập; khách thì
 * link cũ `sort_by=low-high|high-low` coi như mặc định. `audience` = `null` cho
 * khách vãng lai (SSR luôn là khách), id user khi đã có phiên.
 */
export const productListQueryKey = (
  options: QueryOptionsType & { locale?: string },
  audience: number | string | null,
  canSortByPrice: boolean,
) => {
  const normalizedSlug = Array.isArray(options.slug)
    ? options.slug.join("/")
    : options.slug;
  const { sort_by, ...restOptions } = options as QueryOptionsType & {
    sort_by?: string | string[];
  };
  const stableOptions = {
    ...restOptions,
    ...(sort_by && (canSortByPrice || !isPriceSort(sort_by)) ? { sort_by } : {}),
    slug: normalizedSlug,
  };
  return [API_ENDPOINTS.PRODUCTS, stableOptions, audience] as const;
};

/** Khoá prefetch SSR: luôn bản khách vãng lai. */
export const guestProductListQueryKey = (
  options: QueryOptionsType & { locale?: string },
) =>
  productListQueryKey(options, null, false);

const useProductsQuery = (options: QueryOptionsType) => {
  const { isAuthorized } = useUI();

  // Mảnh khoá định danh — bắt buộc với mọi query mang giá, xem
  // `usePriceAudienceKey`. Chính query này là chỗ triệu chứng lộ ra:
  // 8 sản phẩm đầu (trang 1, SSR) kẹt "Loading price…" còn từ sản phẩm thứ 9
  // (trang 2, fetch lúc cuộn) có giá.
  const audience = usePriceAudienceKey();

  return useInfiniteQuery<PaginatedProduct, Error>({
    queryKey: productListQueryKey(options, audience, isAuthorized),
    queryFn: fetchProducts,
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const currentPage = lastPage.current_page ?? 1;
      const totalPages = lastPage.last_page ?? 1;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    // Khách: trang đầu đã hydrate từ SSR còn tươi ⇒ không tải lại. Người đã
    // đăng nhập có khoá khác (audience = id) nên không có cache hydrate, vẫn fetch.
    staleTime: PRODUCT_LIST_STALE_TIME,
    gcTime: PRODUCT_LIST_GC_TIME,
    refetchOnMount: true,
  });
};

export { useProductsQuery, fetchProducts };
