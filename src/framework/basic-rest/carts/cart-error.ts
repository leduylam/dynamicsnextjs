import type { AxiosError } from "axios";

/**
 * Câu lỗi hiển thị cho khách khi thêm / sửa / xoá dòng giỏ thất bại.
 * Ưu tiên message đầu của field đầu trong `errors` (422) — `message` tổng của Laravel bị nối
 * hậu tố "(and 1 more error)" khi ≥ 2 lỗi; rồi `message` BE; không có response (mạng) ⇒ `fallback`.
 * Không đụng tới object lỗi (config/headers có thể chứa token) — chỉ đọc chuỗi message.
 */
export function getCartErrorMessage(error: unknown, fallback: string): string {
  const err = error as AxiosError<{
    message?: string;
    errors?: Record<string, string[]>;
  }>;
  const firstFieldError = Object.values(err?.response?.data?.errors ?? {}).find(
    (msgs) => Array.isArray(msgs) && typeof msgs[0] === "string" && msgs[0],
  )?.[0];
  const message = err?.response?.data?.message;
  return (
    firstFieldError ??
    (typeof message === "string" && message ? message : fallback)
  );
}
