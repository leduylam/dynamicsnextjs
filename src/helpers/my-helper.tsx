import { i18n } from "next-i18next";

/**
 * Chèn dấu phân cách hàng nghìn theo locale hiện tại (vi ⇒ "1.390.000", còn lại ⇒ "1,390,000");
 * falsy (0/null/undefined/"") ⇒ "0".
 */
export const number_format = (
  value: number | string | null | undefined,
): string => {
  const separator = i18n?.language === "vi" ? "." : ",";
  return value
    ? value.toString().replace(/(\d)(?=(\d{3})+(?!\d))/g, `$1${separator}`)
    : "0";
};

export const cleanSku = (sku: string) => {
  if (!sku) return "";
  if (sku.includes("-")) {
    const parts = sku.split("-");
    parts.pop(); // bỏ phần cuối
    return parts.join("-");
  }
  if (sku.includes("_")) {
    const parts = sku.split("_");
    parts.pop(); // bỏ phần cuối
    return parts.join("_");
  }

  return sku;
};

// Hàm tính tổng các chữ số của số lượng
const calculateDigitSum = (quantity: number): number => {
  const quantityString = quantity.toString();
  return quantityString
    .split("")
    .reduce((digitSum, digit) => digitSum + Number(digit), 0);
};

// Hàm tính tổng số lượng (tính từ attribute và sub_attribute nếu có)
interface SubAttribute {
  quantity?: number;
}

interface ActiveAttributes {
  quantity?: number;
  sub_attributes?: SubAttribute[];
}

export const calculateTotalQuantity = (
  activeAttributes: ActiveAttributes
): number => {
  if (!activeAttributes) return 0; // Nếu activeAttributes không tồn tại, trả về 0.

  let totalQuantity = 0;

  // Kiểm tra nếu có sub_attribute, nếu không thì chỉ tính từ attribute
  if ((activeAttributes.sub_attributes ?? []).length > 0) {
    totalQuantity = (activeAttributes.sub_attributes ?? []).reduce(
      (sum, subAttr) => {
        // Kiểm tra xem quantity có phải là số hợp lệ không trước khi tách thành chuỗi và tính tổng các chữ số
        const quantity = subAttr.quantity || 0;
        return sum + calculateDigitSum(quantity); // Tính tổng các chữ số của quantity
      },
      0
    );
  } else {
    // Nếu không có sub_attribute, tính tổng từ attribute quantity
    const attributeQuantity = activeAttributes.quantity || 0;
    totalQuantity = calculateDigitSum(attributeQuantity); // Tính tổng các chữ số của quantity
  }

  return totalQuantity;
};
