import { getSafeRedirect } from "@utils/safe-redirect";

/**
 * Trang TRONG site gần nhất khách đã mở ở tab này (việc #3289).
 * `/signin` không được dùng `history.length`/`router.back()` để quay lại: lịch sử đếm cả mục ngoài site
 * (about:blank, Google…) nên tab mới vào thẳng /signin bị đưa ra khỏi site. Dấu này do chính app ghi
 * (sessionStorage — theo tab) ⇒ có thì quay lại đúng trang đó, không có thì về trang chủ.
 */
const KEY = "dsc:last-site-path";

/** Ghi đường dẫn hiện tại (asPath, không tiền tố locale — router tự gắn lại). Trang signin/signup bị getSafeRedirect loại. */
export function rememberSitePath(asPath: string): void {
  const safe = getSafeRedirect(asPath);
  if (!safe || typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(KEY, safe);
  } catch {
    /* chế độ riêng tư chặn storage — bỏ qua, signin sẽ về trang chủ */
  }
}

export function readLastSitePath(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return getSafeRedirect(window.sessionStorage.getItem(KEY));
  } catch {
    return null;
  }
}
