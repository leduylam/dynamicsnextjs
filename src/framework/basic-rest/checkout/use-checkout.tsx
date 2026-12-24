import { API_ENDPOINTS } from "@framework/utils/api-endpoints";
import http from "@framework/utils/http";
import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { toast } from "react-toastify";
import { useTranslation } from "next-i18next";

// Contract khớp admin-vgd `CheckoutRequest` (POST /api/v1/checkout). Cart server-side
// (resolve theo user/site) → KHÔNG gửi items/total/address_id. Mirror client-vgd.
export interface CheckoutInputType {
  name: string;
  email: string;
  phone: string;
  shippingAddressLine1: string;
  shippingAddressLine2?: string;
  shippingCity: string;
  shippingStateProvince: string;
  shippingCountry: string; // ISO-2 (vd "VN")
  company?: string | null;
  customerNote?: string;
  saveAddress?: boolean;
  /** `data.total` của giỏ BE khách đang xem; lệch lúc đặt ⇒ 422 `checkout_total_changed`. */
  expected_total?: number;
}

/** 422 báo tổng đã đổi — form xử lý riêng (tải lại giỏ + xác nhận lại), không toast lỗi chung. */
export const CHECKOUT_TOTAL_CHANGED = "checkout_total_changed";
export type CheckoutErrorBody = {
  message?: string;
  error_code?: string;
  errors?: Record<string, string[]>;
};

async function checkout(input: CheckoutInputType) {
  return http.post(API_ENDPOINTS.CHECKOUT, input);
}
export const useCheckoutMutation = () => {
  const { t } = useTranslation(["common"]);
  return useMutation({
    mutationFn: (input: CheckoutInputType) => checkout(input),
    onSuccess: (data) => {
      toast(data.data.message, {
        progressClassName: "fancy-progress-bar",
        autoClose: 2000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
      // router.push(ROUTES.ORDERS)
      // queryClient.invalidateQueries({
      //   queryKey: [API_ENDPOINTS.CARTS]
      // })
    },
    onError: (error) => {
      // Phân biệt lỗi nghiệp vụ (BE trả message thật: hết hàng, giỏ rỗng, 429…)
      // với lỗi mạng/timeout (không có response). Trước đây chỉ console.log →
      // user bấm Place Order thất bại mà không thấy gì.
      // 422: ưu tiên message đầu của field đầu trong `errors` — `message` tổng của
      // Laravel bị nối hậu tố framework ("... (and 1 more error)") khi ≥2 lỗi.
      const err = error as AxiosError<CheckoutErrorBody>;
      if (err.response?.data?.error_code === CHECKOUT_TOTAL_CHANGED) return;
      const firstFieldError = Object.values(err.response?.data?.errors ?? {}).find(
        (msgs) => Array.isArray(msgs) && typeof msgs[0] === "string" && msgs[0],
      )?.[0];
      const message = err.response
        ? firstFieldError ??
          err.response.data?.message ??
          t("common:text-checkout-failed", { status: err.response.status })
        : t("common:text-checkout-network-error");
      toast.error(message, { autoClose: 5000 });
      console.error("Checkout error response", error);
    },
  });
};
