import type { CheckoutInputType } from "@framework/checkout/use-checkout";

/**
 * Giữ form "Other Address" ở checkout qua F5 trong cùng phiên tab (việc #3413 mục 9).
 * Chỉ lưu đúng các ô của form (địa chỉ giao + ghi chú) khi khách đang ở chế độ "Other Address";
 * xoá khi bấm Cancel, đặt xong, đăng xuất. sessionStorage — theo tab, không đi đâu khác.
 */
const KEY = "dsc:checkout-other-address";

export type CheckoutDraft = Pick<
  CheckoutInputType,
  | "name"
  | "email"
  | "phone"
  | "company"
  | "shippingAddressLine1"
  | "shippingCity"
  | "shippingStateProvince"
  | "shippingCountry"
  | "saveAddress"
  | "customerNote"
>;

const FIELDS: Array<keyof CheckoutDraft> = [
  "name",
  "email",
  "phone",
  "company",
  "shippingAddressLine1",
  "shippingCity",
  "shippingStateProvince",
  "shippingCountry",
  "saveAddress",
  "customerNote",
];

/** Lấy đúng các ô của form (bỏ field lạ) — dùng cả lúc ghi lẫn lúc đọc. */
function pick(src: Partial<CheckoutDraft>): Partial<CheckoutDraft> {
  const out: Record<string, unknown> = {};
  for (const k of FIELDS) {
    const v = src[k];
    if (typeof v === "string" || typeof v === "boolean") out[k] = v;
  }
  return out as Partial<CheckoutDraft>;
}

export function saveCheckoutDraft(values: Partial<CheckoutDraft>): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(pick(values)));
  } catch {
    /* storage đầy / bị chặn: chỉ mất khả năng giữ qua F5 */
  }
}

/** Có bản nháp = khách đang ở "Other Address" (đọc lúc khởi tạo, chỉ ở client). */
export function readCheckoutDraft(): Partial<CheckoutDraft> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? pick(parsed as Partial<CheckoutDraft>) : null;
  } catch {
    return null;
  }
}

export function clearCheckoutDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    /* bỏ qua */
  }
}
