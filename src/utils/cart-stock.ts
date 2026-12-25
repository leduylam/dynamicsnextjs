/**
 * Tồn kho ↔ giỏ hàng — MỘT nơi tính "còn thêm được bao nhiêu" cho mọi chỗ (trang chi tiết,
 * popup xem nhanh, nút tăng ở dòng giỏ). Không đặt luật mới: số tồn là số trang chi tiết đang
 * dùng (`available_stock` → `stock` → `stock_quantity`); BE vẫn là chốt chặn cuối ở checkout.
 */

type LineLike = {
  product_id?: number | string | null;
  variant_id?: number | string | null;
  quantity?: number;
  [key: string]: unknown;
};

/** Tồn CÓ THỂ ĐẶT của 1 dòng sản phẩm/biến thể: ưu tiên available_stock, fallback stock. */
export function availableOf(x: Record<string, unknown> | null | undefined): number {
  const raw =
    (x?.available_stock as number | undefined) ??
    (x?.stock as number | undefined) ??
    (x?.stock_quantity as number | undefined) ??
    0;
  const v = Number(raw);
  return Number.isFinite(v) ? v : 0;
}

/** Còn thêm được bao nhiêu = tồn − số đã có trong giỏ (không âm). `undefined` tồn = không biết = không chặn. */
export function remainingAddable(
  stock: number | undefined | null,
  inCart: number,
): number | undefined {
  if (stock == null) return undefined;
  return Math.max(0, stock - Math.max(0, inCart));
}

const sameId = (a: unknown, b: unknown) => a != null && b != null && Number(a) === Number(b);

/** Tổng số lượng của CÙNG biến thể (hoặc cùng sản phẩm không biến thể) đang nằm trong giỏ. */
export function quantityInCart(
  items: LineLike[] | undefined,
  productId: number | string | null | undefined,
  variantId: number | string | null | undefined,
): number {
  if (!items) return 0;
  return items.reduce((sum, it) => {
    const match =
      variantId != null
        ? sameId(it.variant_id, variantId)
        : sameId(it.product_id, productId) && it.variant_id == null;
    return match ? sum + (Number(it.quantity) || 0) : sum;
  }, 0);
}

/**
 * Tồn đã biết của một dòng giỏ: `available_stock` BE trả (kể cả 0). BE nói `null` = không theo dõi
 * tồn ⇒ không giới hạn (undefined). Field vắng ⇒ `stock` của dòng → undefined (= không chặn).
 */
export function knownStockOfLine(line: LineLike): number | undefined {
  if (line.available_stock === null) return undefined;
  const fromLine = line.available_stock ?? line.stock;
  return fromLine != null && Number.isFinite(Number(fromLine)) ? Number(fromLine) : undefined;
}
