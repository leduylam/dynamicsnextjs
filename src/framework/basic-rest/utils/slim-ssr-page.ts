import type { ProductListPage } from "@framework/types";

type WithImages = { images?: unknown[] | null };

/** Mảng ảnh chỉ giữ ảnh chính (is_main) hoặc ảnh đầu — thẻ chỉ đọc ảnh đại diện / swatch. */
const keepMainImage = (images: unknown[] | null | undefined) => {
  if (!Array.isArray(images) || images.length <= 1) return images;
  const main = images.find((i) => (i as { is_main?: boolean })?.is_main);
  return [main ?? images[0]];
};

/**
 * Rút gọn một trang danh sách thẻ sản phẩm TRƯỚC khi dehydrate vào `__NEXT_DATA__` (props SSR vượt
 * ngưỡng 128 kB của Next ở trang chi tiết — `nassau-short` 307 kB, việc #3412 mục 5). Bỏ phần thẻ
 * không đọc: `data` (bản sao y hệt `products`, người dùng đọc `products ?? data`) và gallery đầy đủ
 * của sản phẩm + từng colorway (giữ ảnh chính). Popup nhanh dùng thẻ làm bản tạm rồi nạp sản phẩm
 * đầy đủ theo slug, nên ảnh thiếu chỉ lùi về ảnh chính trong lúc chờ.
 */
export function slimProductListPageForSsr(page: ProductListPage): ProductListPage {
  const products = (page.products ?? []).map((p) => {
    const slim = { ...p } as typeof p & WithImages & {
      colorways?: Array<WithImages> | null;
    };
    slim.images = keepMainImage(slim.images) as WithImages["images"];
    if (Array.isArray(slim.colorways)) {
      slim.colorways = slim.colorways.map((cw) => ({
        ...cw,
        images: keepMainImage(cw?.images),
      }));
    }
    return slim;
  });
  return { ...page, data: [], products };
}
