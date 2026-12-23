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

// ---- Gợi ý tồn cho dòng giỏ ----------------------------------------------------------------
// Dòng giỏ BE trả KHÔNG có số tồn. Trang chi tiết đã có số này nên ghi lại theo biến thể
// (sessionStorage) để nút tăng ở dòng giỏ dùng; chưa từng mở sản phẩm đó ⇒ không biết ⇒ không chặn.
const HINT_KEY = "dsc-stock-hints";

const hintKey = (productId: unknown, variantId: unknown) =>
  variantId != null ? `v${Number(variantId)}` : `p${Number(productId)}`;

function readHints(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.sessionStorage.getItem(HINT_KEY) || "{}") as Record<string, number>;
  } catch {
    return {};
  }
}

export function rememberStock(
  entries: Array<{ productId: unknown; variantId?: unknown; stock: number }>,
): void {
  if (typeof window === "undefined" || entries.length === 0) return;
  try {
    const hints = readHints();
    for (const e of entries) hints[hintKey(e.productId, e.variantId)] = e.stock;
    window.sessionStorage.setItem(HINT_KEY, JSON.stringify(hints));
  } catch {
    /* sessionStorage đầy / bị chặn: bỏ qua, chỉ mất gợi ý */
  }
}

/**
 * Tồn đã biết của một dòng giỏ. `available_stock` BE (kể cả 0) thắng gợi ý; BE nói `null` = không
 * theo dõi tồn ⇒ không giới hạn (undefined, KHÔNG rơi về gợi ý cũ — gợi ý có thể đã lỗi thời);
 * field vắng hẳn (BE cũ) ⇒ `stock` → gợi ý trang chi tiết → undefined.
 */
export function knownStockOfLine(line: LineLike): number | undefined {
  if (line.available_stock === null) return undefined;
  const fromLine = line.available_stock ?? line.stock;
  if (fromLine != null && Number.isFinite(Number(fromLine))) return Number(fromLine);
  const hint = readHints()[hintKey(line.product_id, line.variant_id)];
  return typeof hint === "number" ? hint : undefined;
}
