// Sau deploy, tab đang mở vẫn xin chunk JS/CSS của bản cũ (`/_next/static/...`) mà bản mới
// không còn ⇒ 404. Điều hướng thường Next tự tải lại (data 404 / lệch deploymentId), nhưng
// chunk nạp động (next/dynamic: popup sản phẩm, đăng nhập…) thì chỉ trả màn trống, không báo lỗi.
// Bắt lỗi tải tài nguyên `/_next/static/` và tải lại trang MỘT lần (chốt chống vòng lặp 60 giây).
// Mất: state component / form đang gõ dở (giỏ nằm ở server nên giữ; URL giữ nguyên).
const GUARD_KEY = "dsc-stale-chunk-reload";
const GUARD_MS = 60_000;

export function isStaticAssetUrl(url: string | undefined | null): boolean {
  return !!url && /\/_next\/static\//.test(url);
}

/** Cho phép tải lại nếu lần tải lại trước (trong cùng tab) cách đây ≥ GUARD_MS. */
export function canReload(storage: Pick<Storage, "getItem" | "setItem">, now: number): boolean {
  try {
    const last = Number(storage.getItem(GUARD_KEY) || 0);
    if (last && now - last < GUARD_MS) return false;
    storage.setItem(GUARD_KEY, String(now));
    return true;
  } catch {
    return false; // không có sessionStorage ⇒ không dám tải lại (tránh vòng lặp)
  }
}

export function installStaleChunkReload(): () => void {
  const reload = () => {
    if (canReload(window.sessionStorage, Date.now())) window.location.reload();
  };
  // Lỗi tải <script>/<link> không nổi bọt ⇒ nghe ở pha capture.
  const onResourceError = (e: Event) => {
    const t = e.target as (HTMLScriptElement & HTMLLinkElement) | null;
    if (t && (t.tagName === "SCRIPT" || t.tagName === "LINK") && isStaticAssetUrl(t.src || t.href)) {
      reload();
    }
  };
  const onRejection = (e: PromiseRejectionEvent) => {
    const r = e.reason as { name?: string; message?: string } | undefined;
    if (r?.name === "ChunkLoadError" || /Loading chunk|Failed to load chunk/i.test(r?.message || "")) {
      reload();
    }
  };
  window.addEventListener("error", onResourceError, true);
  window.addEventListener("unhandledrejection", onRejection);
  return () => {
    window.removeEventListener("error", onResourceError, true);
    window.removeEventListener("unhandledrejection", onRejection);
  };
}
