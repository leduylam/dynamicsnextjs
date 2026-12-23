import { AxiosError } from 'axios';
import type { TFunction } from 'i18next';

type Translate = TFunction<'common'>;

/**
 * Thông báo lỗi đăng nhập theo mã HTTP. Ưu tiên `message` BE đã dịch theo
 * Accept-Language; thiếu thì dùng khoá i18n dự phòng (common.json).
 * 429: nêu thời gian chờ từ `Retry-After` (giây) nếu proxy chuyển tiếp.
 */
export function getLoginErrorMessage(error: unknown, t: Translate): string {
  if (!(error instanceof AxiosError) || !error.response) {
    return t('login-error-generic');
  }
  const { status, data, headers } = error.response;
  const beMessage =
    typeof data?.message === 'string' && data.message.trim() !== ''
      ? data.message
      : null;

  if (status === 401) return beMessage || t('login-failed');
  if (status === 403) return beMessage || t('login-forbidden');
  if (status === 429) {
    if (beMessage) return beMessage;
    const seconds = Number.parseInt(String(headers?.['retry-after'] ?? ''), 10);
    return Number.isFinite(seconds) && seconds > 0
      ? t('login-rate-limited-wait', { seconds })
      : t('login-rate-limited');
  }
  return t('login-error-generic');
}
