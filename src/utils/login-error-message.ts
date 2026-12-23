import { AxiosError } from 'axios';
import type { TFunction } from 'i18next';

type Translate = TFunction<'common'>;

interface AuthErrorKeys {
  unauthorized: string;
  forbidden: string;
  rateLimited: string;
  rateLimitedWait: string;
  generic: string;
}

const LOGIN_KEYS: AuthErrorKeys = {
  unauthorized: 'login-failed',
  forbidden: 'login-forbidden',
  rateLimited: 'login-rate-limited',
  rateLimitedWait: 'login-rate-limited-wait',
  generic: 'login-error-generic',
};

// Đăng ký / quên mật khẩu / đặt lại mật khẩu: câu trung tính, không nhắc "đăng nhập".
const AUTH_KEYS: AuthErrorKeys = {
  unauthorized: 'auth-error-generic',
  forbidden: 'auth-forbidden',
  rateLimited: 'auth-rate-limited',
  rateLimitedWait: 'auth-rate-limited-wait',
  generic: 'auth-error-generic',
};

/**
 * Chọn câu lỗi theo mã HTTP. Ưu tiên `message` BE đã dịch theo Accept-Language;
 * thiếu thì dùng khoá i18n dự phòng (common.json). 429: nêu thời gian chờ từ
 * `Retry-After` (giây) nếu proxy chuyển tiếp. Mạng / 5xx / lỗi lạ → câu chung.
 */
function resolveMessage(
  error: unknown,
  t: Translate,
  keys: AuthErrorKeys,
  genericOverride?: string,
): string {
  const generic = genericOverride ?? t(keys.generic);
  if (!(error instanceof AxiosError) || !error.response) return generic;
  const { status, data, headers } = error.response;
  const beMessage =
    typeof data?.message === 'string' && data.message.trim() !== ''
      ? data.message
      : null;

  if (status === 401) return beMessage || t(keys.unauthorized);
  if (status === 403) return beMessage || t(keys.forbidden);
  if (status === 429) {
    if (beMessage) return beMessage;
    const seconds = Number.parseInt(String(headers?.['retry-after'] ?? ''), 10);
    return Number.isFinite(seconds) && seconds > 0
      ? t(keys.rateLimitedWait, { seconds })
      : t(keys.rateLimited);
  }
  return generic;
}

/** Thông báo lỗi đăng nhập theo mã HTTP. */
export function getLoginErrorMessage(error: unknown, t: Translate): string {
  return resolveMessage(error, t, LOGIN_KEYS);
}

/**
 * Lỗi form đăng ký / quên mật khẩu / đặt lại mật khẩu (403 · 429 · mạng · 5xx).
 * 422 do form tự xử lý (lỗi dưới ô) — gọi {@link getValidationMessage} cho ca không gắn được ô.
 */
export function getAuthErrorMessage(
  error: unknown,
  t: Translate,
  genericOverride?: string,
): string {
  return resolveMessage(error, t, AUTH_KEYS, genericOverride);
}

/** 422: câu đầu tiên của `errors` (hoặc `message`) BE trả, đã dịch theo Accept-Language; không có → null. */
export function getValidationMessage(error: unknown): string | null {
  if (!(error instanceof AxiosError) || error.response?.status !== 422) return null;
  const data = error.response.data;
  const errors = data?.errors && typeof data.errors === 'object' ? Object.values(data.errors) : [];
  for (const list of errors) {
    const first = Array.isArray(list) ? list[0] : list;
    if (typeof first === 'string' && first) return first;
  }
  return typeof data?.message === 'string' && data.message.trim() !== '' ? data.message : null;
}
