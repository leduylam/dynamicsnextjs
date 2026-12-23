/**
 * URL trang dùng `?sort_by=<giá trị ô sắp xếp>`; BE (ProductFilterBuilder) chỉ đọc
 * tham số `sort` với giá trị trong StorefrontProductListRequest::SORTS. Một chỗ map
 * duy nhất cho mọi trang danh sách (products, search, category, collection, brand).
 * Nhận cả giá trị cũ low-high / high-low để link đã chia sẻ vẫn có nghĩa.
 */
const SORT_BY_TO_API: Record<string, string> = {
  newest: "newest",
  popularity: "popularity",
  "low-high": "price-low-high",
  "high-low": "price-high-low",
  "price-low-high": "price-low-high",
  "price-high-low": "price-high-low",
};

/** Ô sắp xếp theo giá chỉ có nghĩa với người xem được giá (cờ `isAuthorized`). */
export function isPriceSort(sortBy?: string | string[]): boolean {
  return toApiSort(sortBy)?.startsWith("price-") === true;
}

/** Giá trị `sort` gửi BE; undefined = mặc định (ô "Sắp xếp" hoặc giá trị lạ). */
export function toApiSort(sortBy?: string | string[]): string | undefined {
  const raw = Array.isArray(sortBy) ? sortBy[0] : sortBy;
  return raw ? SORT_BY_TO_API[raw] : undefined;
}
