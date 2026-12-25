import Input from "@components/ui/input";
import { useForm } from "react-hook-form";
import TextArea from "@components/ui/text-area";
import {
  useCheckoutMutation,
  CheckoutInputType,
  CheckoutErrorBody,
  CHECKOUT_TOTAL_CHANGED,
} from "@framework/checkout/use-checkout";
import { useCartQuery } from "@framework/carts/get-all-cart";
import { number_format } from "src/helpers/my-helper";
import type { AxiosError } from "axios";
import { CheckBox } from "@components/ui/checkbox";
import Button from "@components/ui/button";
import {
  useDeliveryAddressQuery,
  Address,
} from "@framework/checkout/get-all-address";
import { useEffect, useRef, useState } from "react";
import CheckoutList from "./checkout-list";
import { useRouter } from "next/router";
import { useQueryClient } from "@tanstack/react-query";
import { API_ENDPOINTS } from "@framework/utils/api-endpoints";
import { ROUTES } from "@utils/routes";
import { toast } from "react-toastify";
import { useTranslation } from "next-i18next";
import {
  clearCheckoutDraft,
  readCheckoutDraft,
  saveCheckoutDraft,
} from "@utils/checkout-draft";

const CheckoutForm: React.FC = () => {
  const { t } = useTranslation(["common", "forms"]);
  const router = useRouter();
  const queryClient = useQueryClient();
  const [initialDraft] = useState(readCheckoutDraft);
  const { mutate: placeOrder, isPending } = useCheckoutMutation();
  const { data: cart, refetch: refetchCart } = useCartQuery();
  // Có giá trị = BE báo tổng đã đổi: giỏ đã tải lại, chờ khách xác nhận tổng mới.
  const [totalChangedMessage, setTotalChangedMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    reset,
    formState: { errors },
  } = useForm<CheckoutInputType>({
    // F5 khi đang ở "Other Address": đọc lại bản gõ dở + ghi chú (chỉ có ở client; useForm chỉ lấy lần đầu).
    defaultValues: { shippingCountry: "VN", saveAddress: false, ...initialDraft },
  });
  const { data: deliveryAddress } = useDeliveryAddressQuery();
  const [isFormVisible, setIsFormVisible] = useState(
    initialDraft ? true : deliveryAddress ? deliveryAddress.length === 0 : false,
  );
  const [addressId, setAddressId] = useState<number | null>(null);
  // Đang ở chế độ "Other Address": addressId = null là CHỦ Ý, đừng mặc định lại địa chỉ đầu.
  const [isOtherAddress, setIsOtherAddress] = useState(initialDraft != null);
  // Địa chỉ đang chọn trước khi bấm "Other Address" (Cancel trả về đây) + bản gõ dở của
  // "Other Address" (bấm lại thì giữ bản gõ dở; chưa gõ gì thì form trống).
  const prevAddressIdRef = useRef<number | null>(null);
  const otherDraftRef = useRef<Partial<CheckoutInputType> | null>(null);

  // Đổ địa chỉ đã lưu vào form fields (BE đọc field, KHÔNG nhận address_id).
  const populateFromAddress = (a: Address) => {
    setValue(
      "name",
      a.name || `${a.first_name ?? ""} ${a.last_name ?? ""}`.trim(),
    );
    setValue("email", a.email ?? "");
    setValue("phone", a.phone ?? "");
    setValue("company", a.company ?? "");
    setValue("shippingAddressLine1", a.address_line_1 ?? "");
    setValue("shippingCity", a.city ?? "");
    setValue("shippingStateProvince", a.state_province ?? "");
    setValue("shippingCountry", a.country ?? "VN");
  };

  function onSubmit(input: CheckoutInputType) {
    // Saved address có thể thiếu field (name/phone/email/city/state) — được tạo
    // từ path khác (dashboard order / profile) không bắt buộc đủ như checkout.
    // Khi chọn address kiểu đó, form bị ẩn nên user không thấy field trống →
    // Place Order gửi rỗng → BE 422 khó hiểu. Chặn tại client: mở form editable
    // (đã pre-fill phần có sẵn) để user điền nốt trước khi đặt.
    const requiredFields: Array<{
      key: keyof CheckoutInputType;
      labelKey: string;
    }> = [
      { key: "name", labelKey: "forms:label-name" },
      { key: "phone", labelKey: "common:text-phone" },
      { key: "email", labelKey: "common:text-email" },
      { key: "shippingAddressLine1", labelKey: "common:text-address" },
      { key: "shippingCity", labelKey: "forms:field-city" },
      { key: "shippingStateProvince", labelKey: "forms:field-state-province" },
      { key: "shippingCountry", labelKey: "forms:field-country" },
    ];
    const missing = requiredFields.filter(
      (f) => !String(input[f.key] ?? "").trim(),
    );
    if (missing.length > 0) {
      setIsFormVisible(true);
      toast.error(
        t("forms:checkout-complete-fields", {
          fields: missing.map((f) => t(f.labelKey)).join(", "),
        }),
      );
      return;
    }

    // input đã đúng contract BE (shipping fields phẳng). Cart server-side.
    // expected_total = đúng `total` giỏ BE đang hiện ở "Your order" (không tự cộng lại).
    const payload = cart ? { ...input, expected_total: cart.total } : input;
    placeOrder(payload, {
      onError: (error) => {
        const body = (error as AxiosError<CheckoutErrorBody>).response?.data;
        if (body?.error_code !== CHECKOUT_TOTAL_CHANGED) return;
        setTotalChangedMessage(body.message ?? "");
        void refetchCart();
      },
      onSuccess: () => {
        setTotalChangedMessage(null);
        clearCheckoutDraft();
        // BE xoá cart items trong checkout — chỉ invalidate để UI cập nhật.
        queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.CARTS] });
        router.push(ROUTES.ORDERS);
      },
    });
  }

  // Chưa chọn địa chỉ nào mà đã có danh sách ⇒ mặc định địa chỉ đầu (chỉnh state lúc render).
  if (deliveryAddress && deliveryAddress.length > 0 && addressId === null && !isOtherAddress) {
    setAddressId(deliveryAddress[0].id);
  }

  // Mặc định đó (hoặc mỗi lần addressId đổi) đổ vào form — setValue của react-hook-form là
  // tác dụng phụ ngoài React nên giữ trong effect, không còn setState trong effect.
  useEffect(() => {
    const a =
      addressId != null ? deliveryAddress?.find((x) => x.id === addressId) : undefined;
    if (a) populateFromAddress(a);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addressId]);

  // Đang ở "Other Address" ⇒ mỗi lần gõ ghi lại các ô của form; thoát chế độ (Cancel) ⇒ xoá.
  useEffect(() => {
    if (!isOtherAddress) {
      clearCheckoutDraft();
      return;
    }
    saveCheckoutDraft(getValues());
  }, [isOtherAddress, getValues]);

  const handleChangeRadios = (id: number | null) => {
    setAddressId(id);
    const a =
      id != null ? deliveryAddress?.find((x) => x.id === id) : undefined;
    if (a) populateFromAddress(a);
  };
  const handleOtherAddress = () => {
    prevAddressIdRef.current = addressId;
    // Ô thuộc địa chỉ giao (kể cả tên/SĐT/email người nhận) về trống hoặc bản gõ dở;
    // customerNote không thuộc địa chỉ nên giữ nguyên.
    const draft = otherDraftRef.current;
    const note = getValues("customerNote");
    reset({
      shippingCountry: "VN",
      saveAddress: false,
      ...draft,
      customerNote: note,
    });
    setIsFormVisible(true);
    setIsOtherAddress(true);
    setAddressId(null);
  };
  const handleCancelForm = () => {
    otherDraftRef.current = {
      name: getValues("name"),
      email: getValues("email"),
      phone: getValues("phone"),
      company: getValues("company"),
      shippingAddressLine1: getValues("shippingAddressLine1"),
      shippingCity: getValues("shippingCity"),
      shippingStateProvince: getValues("shippingStateProvince"),
      shippingCountry: getValues("shippingCountry"),
      saveAddress: getValues("saveAddress"),
    };
    const prevId = prevAddressIdRef.current ?? deliveryAddress?.[0]?.id ?? null;
    const a =
      prevId != null ? deliveryAddress?.find((x) => x.id === prevId) : undefined;
    if (a) populateFromAddress(a);
    setIsOtherAddress(false);
    setAddressId(prevId);
    setIsFormVisible(false);
  };
  return (
    <>
      <h2 className="text-lg md:text-xl xl:text-2xl font-bold text-heading mb-6 xl:mb-8">
        {t("common:text-shipping-address")}
      </h2>
      <form
        onSubmit={handleSubmit(onSubmit)}
        // change/input nổi bọt từ mọi ô (kể cả ghi chú) ⇒ ghi lại bản gõ dở khi đang ở "Other Address".
        onChange={() => isOtherAddress && saveCheckoutDraft(getValues())}
        className="w-full mx-auto flex flex-col justify-center "
        noValidate
      >
        <div className="flex flex-col space-y-4 lg:space-y-5">
          {deliveryAddress && deliveryAddress.length && !isFormVisible ? (
            <CheckoutList
              items={deliveryAddress}
              handleOtherAddress={handleOtherAddress}
              handleChangeRadios={handleChangeRadios}
              addressId={addressId}
            />
          ) : (
            <>
              <div className="flex flex-col lg:flex-row space-y-4 lg:space-y-0">
                <Input
                  labelKey={t("forms:label-name-star")}
                  {...register("name", { required: "forms:name-required" })}
                  errorKey={errors.name?.message}
                  variant="solid"
                  className="w-full"
                />
              </div>
              <div className="flex flex-col lg:flex-row space-y-4 lg:space-y-0">
                <Input
                  type="tel"
                  labelKey={t("forms:label-phone-star")}
                  {...register("phone", { required: "forms:checkout-phone-required" })}
                  errorKey={errors.phone?.message}
                  variant="solid"
                  className="w-full lg:w-1/2 "
                />
                <Input
                  type="email"
                  labelKey={t("forms:label-email-star")}
                  {...register("email", {
                    required: "forms:email-required",
                    pattern: {
                      value:
                        /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
                      message: "forms:email-error",
                    },
                  })}
                  errorKey={errors.email?.message}
                  variant="solid"
                  className="w-full lg:w-1/2 ltr:lg:ml-3 rtl:lg:mr-3 mt-2 md:mt-0"
                />
              </div>
              <Input
                labelKey={t("forms:label-address")}
                {...register("shippingAddressLine1", {
                  required: "forms:address-required",
                })}
                errorKey={errors.shippingAddressLine1?.message}
                variant="solid"
              />
              <div className="flex flex-col lg:flex-row space-y-4 lg:space-y-0">
                <Input
                  labelKey={t("forms:label-city-star")}
                  {...register("shippingCity", {
                    required: "forms:city-required",
                  })}
                  errorKey={errors.shippingCity?.message}
                  variant="solid"
                  className="w-full lg:w-1/2 "
                />
                <Input
                  labelKey={t("forms:label-state-province-star")}
                  {...register("shippingStateProvince", {
                    required: "forms:state-province-required",
                  })}
                  errorKey={errors.shippingStateProvince?.message}
                  variant="solid"
                  className="w-full lg:w-1/2 ltr:lg:ml-3 rtl:lg:mr-3 mt-2 md:mt-0"
                />
              </div>
              <div className="w-full">
                <label className="block text-body-dark font-semibold text-sm leading-none mb-3">
                  {t("forms:label-country-star")}
                </label>
                <select
                  {...register("shippingCountry", {
                    required: "forms:country-required",
                  })}
                  className="px-4 h-12 flex items-center w-full rounded appearance-none transition duration-300 ease-in-out text-heading text-sm focus:outline-none focus:ring-0 border border-gray-300 focus:border-2 focus:border-heading"
                >
                  <option value="VN">{t("forms:country-vn")}</option>
                  <option value="US">{t("forms:country-us")}</option>
                  <option value="GB">{t("forms:country-gb")}</option>
                </select>
                {errors.shippingCountry?.message && (
                  <p className="my-2 text-xs text-red-500">
                    {t(errors.shippingCountry.message)}
                  </p>
                )}
              </div>
              <div className="relative flex items-center justify-between ">
                <CheckBox
                  labelKey={t("forms:label-save-information")}
                  {...register("saveAddress")}
                />
                {deliveryAddress && deliveryAddress.length && (
                  <p
                    onClick={handleCancelForm}
                    className="cursor-pointer text-sm font-semibold hover:underline text-red-500"
                  >
                    {t("forms:text-cancel")}
                  </p>
                )}
              </div>
            </>
          )}

          <TextArea
            labelKey={t("forms:label-order-notes")}
            {...register("customerNote")}
            placeholderKey={t("forms:placeholder-order-notes")}
            className="relative pt-3 xl:py-6 "
          />
          {totalChangedMessage !== null && (
            <div
              role="alert"
              className="rounded-md border border-amber-400 bg-amber-50 px-4 py-3 text-sm text-heading"
            >
              <p className="font-semibold">{t("common:text-total-changed")}</p>
              {totalChangedMessage && <p className="mt-1">{totalChangedMessage}</p>}
              <p className="mt-2 font-semibold">
                {t("common:text-new-total")}: {number_format(cart?.total ?? 0)}
              </p>
            </div>
          )}
          <div className="flex w-full">
            <Button
              className="w-full sm:w-auto bg-blue-700 hover:bg-blue-600"
              loading={isPending}
              disabled={isPending}
            >
              {totalChangedMessage !== null
                ? t("common:button-confirm-new-total")
                : t("common:button-place-order")}
            </Button>
          </div>
        </div>
      </form>
    </>
  );
};

export default CheckoutForm;
