import { useUI } from '@contexts/ui.context';
import { API_ENDPOINTS } from "@framework/utils/api-endpoints";
import http from "@framework/utils/http";
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { useTranslation } from 'next-i18next';
import { AxiosError } from 'axios';
import { useAuth } from '@contexts/auth/auth-context';
import { handleLoginSuccess } from '@utils/auth-helper';
import { adaptLogin, adaptMe } from "@framework/utils/adapt";
import type { AuthSession } from "@framework/types";
export interface LoginInputType {
  email: string;
  password: string;
  remember_me: boolean;
}
async function login(input: LoginInputType) {
  const res = await http.post(API_ENDPOINTS.LOGIN, input);
  // handleLoginSuccess đọc data.data → trả về shape DSC qua adaptLogin.
  return { data: adaptLogin(res.data) };
}
export async function me(): Promise<AuthSession> {
  const response = await http.get(API_ENDPOINTS.ME);
  return adaptMe(response.data);
}
export const useLoginMutation = () => {
  const { authorize, closeModal } = useUI();
  const { login: authLogin } = useAuth();
  const queryClient = useQueryClient();
  const { t } = useTranslation('common');

  return useMutation({
    mutationFn: (input: LoginInputType) => login(input),
    onSuccess: async (data) => {
      try {
        await handleLoginSuccess(data, authLogin, authorize);
        // Invalidate product/cart queries để refetch với token mới → tránh giá 0, không cần refresh trang
        queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.PRODUCT] });
        queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.PRODUCTS] });
        queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.RELATED_PRODUCTS] });
        queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.NEW_ARRIVAL_PRODUCTS] });
        queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.NEW_ARRIVAL_PRODUCTS_ANCIENT] });
        queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.BEST_SELLER_PRODUCTS] });
        queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.SEARCH] });
        queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.CARTS] });
        closeModal();
      } catch {
        toast.error("Failed to fetch user data");
      }
    },
    onError: (data: unknown) => {
      if (data instanceof AxiosError && data?.response?.status === 401) {
        // BE trả `message` đã dịch theo Accept-Language; thiếu thì dùng chuỗi dự phòng i18n.
        toast.error(data.response.data?.message || t('login-failed'), {
          position: "top-right",
          autoClose: 2000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
      }
    },
  });
};
