/**
 * Tham số đích sau đăng nhập (`/signin?redirect=<đường dẫn nội bộ>`) — việc #3202.
 * Chống open redirect: CHỈ nhận đường dẫn tương đối bắt đầu bằng đúng MỘT dấu `/`.
 * Không hợp lệ ⇒ trả null, nơi gọi đi theo hành vi mặc định.
 */
export const REDIRECT_PARAM = "redirect";

const AUTH_PAGES = new Set(["/signin", "/signup"]);

/** Điều khiển, khoảng trắng, DEL/C1, dấu ngắt dòng Unicode. */
function hasControlOrSpace(s: string): boolean {
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c <= 0x20 || (c >= 0x7f && c <= 0x9f) || c === 0x2028 || c === 0x2029) return true;
  }
  return false;
}

export function getSafeRedirect(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0 || value.length > 2048) return null;
  if (!value.startsWith("/")) return null; // có scheme / tương đối / rỗng
  if (value.startsWith("//") || value.includes("\\")) return null; // //host, /\host
  if (hasControlOrSpace(value)) return null; // xuống dòng, tab, khoảng trắng, điều khiển
  // Đường dẫn thuần (bỏ query/hash, tiền tố locale 2 chữ) — chặn quay về chính trang signin/signup.
  const path = value.split(/[?#]/)[0].replace(/^\/[a-z]{2}(?=\/|$)/, "").replace(/\/+$/, "") || "/";
  if (AUTH_PAGES.has(path)) return null;
  return value;
}
