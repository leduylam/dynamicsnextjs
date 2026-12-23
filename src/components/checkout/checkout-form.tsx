import Input from "@components/ui/input";
import { useForm } from "react-hook-form";
import TextArea from "@components/ui/text-area";
import {
  useCheckoutMutation,
  CheckoutInputType,
} from "@framework/checkout/use-checkout";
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

const CheckoutForm: React.FC = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutate: placeOrder, isPending } = useCheckoutMutation();
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    reset,
    formState: { errors },
  } = useForm<CheckoutInputType>({
    defaultValues: { shippingCountry: "VN", saveAddress: false },
  });
  const { data: deliveryAddress } = useDeliveryAddressQuery();
  const [isFormVisible, setIsFormVisible] = useState(
    deliveryAddress ? deliveryAddress.length === 0 : false,
  );
  const [addressId, setAddressId] = useState<number | null>(null);
  // Đang ở chế độ "Other Address": addressId = null là CHỦ Ý, đừng mặc định lại địa chỉ đầu.
  const [isOtherAddress, setIsOtherAddress] = useState(false);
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
      label: string;
    }> = [
      { key: "name", label: "Name" },
      { key: "phone", label: "Phone" },
      { key: "email", label: "Email" },
      { key: "shippingAddressLine1", label: "Address" },
      { key: "shippingCity", label: "City" },
      { key: "shippingStateProvince", label: "State/Province" },
      { key: "shippingCountry", label: "Country" },
    ];
    const missing = requiredFields.filter(
      (f) => !String(input[f.key] ?? "").trim(),
    );
    if (missing.length > 0) {
      setIsFormVisible(true);
      toast.error(`Please complete: ${missing.map((f) => f.label).join(", ")}`);
      return;
    }

    // input đã đúng contract BE (shipping fields phẳng). Cart server-side.
    placeOrder(input, {
      onSuccess: () => {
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
        Shipping Address
      </h2>
      <form
        onSubmit={handleSubmit(onSubmit)}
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
                  labelKey="Name *"
                  {...register("name", { required: "Name is required" })}
                  errorKey={errors.name?.message}
                  variant="solid"
                  className="w-full"
                />
              </div>
              <div className="flex flex-col lg:flex-row space-y-4 lg:space-y-0">
                <Input
                  type="tel"
                  labelKey="Phone *"
                  {...register("phone", { required: "Phone is required" })}
                  errorKey={errors.phone?.message}
                  variant="solid"
                  className="w-full lg:w-1/2 "
                />
                <Input
                  type="email"
                  labelKey="Email *"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value:
                        /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
                      message: "Please provide valid email address",
                    },
                  })}
                  errorKey={errors.email?.message}
                  variant="solid"
                  className="w-full lg:w-1/2 ltr:lg:ml-3 rtl:lg:mr-3 mt-2 md:mt-0"
                />
              </div>
              <Input
                labelKey="Address *"
                {...register("shippingAddressLine1", {
                  required: "Address is required",
                })}
                errorKey={errors.shippingAddressLine1?.message}
                variant="solid"
              />
              <div className="flex flex-col lg:flex-row space-y-4 lg:space-y-0">
                <Input
                  labelKey="City *"
                  {...register("shippingCity", {
                    required: "City is required",
                  })}
                  errorKey={errors.shippingCity?.message}
                  variant="solid"
                  className="w-full lg:w-1/2 "
                />
                <Input
                  labelKey="State / Province *"
                  {...register("shippingStateProvince", {
                    required: "State/Province is required",
                  })}
                  errorKey={errors.shippingStateProvince?.message}
                  variant="solid"
                  className="w-full lg:w-1/2 ltr:lg:ml-3 rtl:lg:mr-3 mt-2 md:mt-0"
                />
              </div>
              <div className="w-full">
                <label className="block text-body-dark font-semibold text-sm leading-none mb-3">
                  Country *
                </label>
                <select
                  {...register("shippingCountry", {
                    required: "Country is required",
                  })}
                  className="px-4 h-12 flex items-center w-full rounded appearance-none transition duration-300 ease-in-out text-heading text-sm focus:outline-none focus:ring-0 border border-gray-300 focus:border-2 focus:border-heading"
                >
                  <option value="VN">Vietnam</option>
                  <option value="US">United States</option>
                  <option value="GB">United Kingdom</option>
                </select>
                {errors.shippingCountry?.message && (
                  <p className="my-2 text-xs text-red-500">
                    {errors.shippingCountry.message}
                  </p>
                )}
              </div>
              <div className="relative flex items-center justify-between ">
                <CheckBox
                  labelKey="Save this information for next time"
                  {...register("saveAddress")}
                />
                {deliveryAddress && deliveryAddress.length && (
                  <p
                    onClick={handleCancelForm}
                    className="cursor-pointer text-sm font-semibold hover:underline text-red-500"
                  >
                    Cancel
                  </p>
                )}
              </div>
            </>
          )}

          <TextArea
            labelKey="Order Notes (Optional)"
            {...register("customerNote")}
            placeholderKey="Notes about your order, e.g. special notes for delivery"
            className="relative pt-3 xl:py-6 "
          />
          <div className="flex w-full">
            <Button
              className="w-full sm:w-auto bg-blue-700 hover:bg-blue-600"
              loading={isPending}
              disabled={isPending}
            >
              Place Order
            </Button>
          </div>
        </div>
      </form>
    </>
  );
};

export default CheckoutForm;
