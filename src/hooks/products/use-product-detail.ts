import { useState, useMemo, useEffect } from "react";
import { useCartMutation } from "@framework/carts/use-cart";
import { useCartQuery } from "@framework/carts/get-all-cart";
import {
  availableOf,
  quantityInCart,
  remainingAddable,
  rememberStock,
} from "@utils/cart-stock";
import { useAuth } from "@contexts/auth/auth-context";
import { getImageUrl } from "@utils/get-image-url";
import { Product } from "@framework/types";
import {
  buildVariantOptionsFromVariants,
  findVariantByAttributes,
  filterVariantOptionsBySelections,
  sortAttributesByDisplayOrder,
} from "@framework/utils/build-variant-options";
import {
  type ColorwayForImages,
  findColorwayByAttributeValue,
  getProductImagesFromColorway,
} from "@utils/product-image-helpers";
import {
  UseProductDetailOptions,
  UseProductDetailReturn,
  ProductVariant,
  VariationOption,
} from "@/types/product-detail";

/** Mảng rỗng ổn định — `|| []` tạo mảng mới mỗi render làm useMemo tính lại. */
const NO_VARIANTS: ProductVariant[] = [];


/**
 * Hook xử lý logic product detail: variant/colorway/SKU/gallery (port từ client-vgd)
 * + B2B cart của client-dsc (useCartMutation + canWholeSalePrice).
 */
export function useProductDetail(
  options: UseProductDetailOptions,
): UseProductDetailReturn {
  const { product, initialQueryParams } = options;

  const { mutate: updateCart } = useCartMutation();
  const { accessRights } = useAuth();
  const canWholeSalePrice = accessRights?.canWholeSalePrice ?? false;

  const [rawQuantity, setQuantity] = useState(1);
  const [addToCartLoader, setAddToCartLoader] = useState<boolean>(false);

  type ProductWithVariants = Product & {
    variants?: ProductVariant[];
    uuid?: string | number;
    colorways?: ColorwayForImages[];
  };

  const productWithVariants = product as ProductWithVariants | null | undefined;
  const variants = productWithVariants?.variants ?? NO_VARIANTS;
  const productId =
    productWithVariants?.id || productWithVariants?.uuid || null;

  const productVariantOptions =
    (
      product as {
        variant_options?: Array<{ name: string; values?: string[] }>;
      }
    )?.variant_options ?? null;

  const allVariations = useMemo(
    () => buildVariantOptionsFromVariants(variants, productVariantOptions),
    [variants, productVariantOptions],
  );

  const allAttrNames = Object.keys(allVariations);
  const parentAttributeName = allAttrNames.length > 0 ? allAttrNames[0] : null;
  const childAttributeNames = allAttrNames.slice(1);

  // Lựa chọn thuộc tính = MỘT nguồn, suy lúc render (không effect):
  //   `picked` = khách đã bấm hoặc URL ?color=…&size=… hợp lệ → rỗng thì mặc định của CHÍNH
  //   sản phẩm đang xem (option đầu còn hàng).
  // Đổi sản phẩm ⇒ `picked` về rỗng nên biến thể/số lượng không dính sản phẩm trước.
  const queryAttributes: Record<string, string> | null = (() => {
    if (variants.length === 0 || !parentAttributeName) return null;
    if (!initialQueryParams || Object.keys(initialQueryParams).length === 0) {
      return null;
    }
    const fromQuery: Record<string, string> = {};
    for (const attrName of allAttrNames) {
      const raw = initialQueryParams[attrName.toLowerCase().trim()];
      const paramValue = Array.isArray(raw) ? raw[0] : raw;
      if (paramValue == null || String(paramValue).trim() === "") continue;
      const normalized = String(paramValue).trim().toLowerCase();
      const opt = (allVariations[attrName] || []).find(
        (o) => String(o.value).trim().toLowerCase() === normalized,
      );
      if (opt) fromQuery[attrName] = opt.value;
    }
    return Object.keys(fromQuery).length > 0 ? fromQuery : null;
  })();
  const queryKey = queryAttributes ? JSON.stringify(queryAttributes) : "";

  const [selection, setSelection] = useState<{
    productId: typeof productId;
    queryKey: string;
    picked: Record<string, string>;
  }>({ productId, queryKey, picked: queryAttributes ?? {} });
  if (selection.productId !== productId || selection.queryKey !== queryKey) {
    // Đổi sản phẩm: bỏ lựa chọn cũ. URL đổi sang ?color/size hợp lệ (back/forward,
    // link ngoài): URL thắng. URL không còn tham số hợp lệ: giữ lựa chọn đang có.
    const keep = selection.productId === productId ? selection.picked : {};
    setSelection({ productId, queryKey, picked: queryAttributes ?? keep });
  }

  const defaultAttributes: Record<string, string> = (() => {
    if (variants.length === 0 || !parentAttributeName) return {};
    const parentOptions = allVariations[parentAttributeName] || [];
    const firstAvailableOption =
      parentOptions.find((opt: VariationOption) => (opt.stock ?? 0) > 0) ||
      parentOptions[0];
    return firstAvailableOption
      ? { [parentAttributeName]: firstAvailableOption.value }
      : {};
  })();
  const attributes = (() => {
    const picked = selection.picked;
    if (Object.keys(picked).length === 0) return defaultAttributes;
    if (!parentAttributeName || picked[parentAttributeName]) return picked;
    // Chỉ có thuộc tính con (vd ?size=M, không ?color): nhóm cha vẫn phải hiện —
    // lấy option cha đầu tiên (theo thứ tự hiển thị) mà BIẾN THỂ cha + con đó còn hàng
    // (cùng nguồn tồn `availableOf` với selectedStock); không màu nào còn hàng thì option cha
    // đầu tiên có biến thể khớp (nút khoá); không khớp thì mặc định của sản phẩm.
    const parentOptions = allVariations[parentAttributeName] || [];
    const variantOf = (o: VariationOption) =>
      findVariantByAttributes(variants, {
        ...picked,
        [parentAttributeName]: o.value,
      });
    const match =
      parentOptions.find((o: VariationOption) => {
        const v = variantOf(o);
        return v != null && availableOf(v as Record<string, unknown>) > 0;
      }) ?? parentOptions.find((o: VariationOption) => variantOf(o));
    const parentValue = match?.value ?? defaultAttributes[parentAttributeName];
    return parentValue ? { [parentAttributeName]: parentValue, ...picked } : picked;
  })();

  // Filter child variants theo parent đã chọn
  const variations = useMemo(
    () =>
      filterVariantOptionsBySelections(
        allVariations,
        variants,
        attributes,
        parentAttributeName,
      ),
    [allVariations, variants, attributes, parentAttributeName],
  );

  const selectedVariant = useMemo(() => {
    return findVariantByAttributes(
      variants,
      attributes,
    ) as ProductVariant | null;
  }, [variants, attributes]);

  // Giá trị của thuộc tính cha đang chọn — suy thẳng từ attributes, không giữ state riêng.
  const selectedParentVariant = parentAttributeName
    ? attributes[parentAttributeName] || null
    : null;

  // Đã chọn đủ attribute bắt buộc chưa
  const variationKeys = Object.keys(variations);
  const isSelected =
    variationKeys.length > 0
      ? Object.keys(attributes).length > 0 &&
        variationKeys.every((variation) =>
          Object.prototype.hasOwnProperty.call(attributes, variation),
        )
      : true;

  function handleAttribute(attribute: { name: string; value: string }) {
    const selectedAttrKey = attribute.name;
    const selectedAttrValue = attribute.value;

    if (!selectedAttrKey || !parentAttributeName) return;

    const pick = (picked: Record<string, string>) =>
      setSelection((prev) => ({ ...prev, picked }));

    if (selectedAttrKey === parentAttributeName) {
      const parentOption = allVariations[parentAttributeName]?.find(
        (opt: VariationOption) => opt.value === selectedAttrValue,
      );
      if (parentOption && (parentOption.stock ?? 0) <= 0) return;

      // Đổi thuộc tính cha ⇒ các thuộc tính con bỏ, về mặc định hợp lệ.
      pick({ [selectedAttrKey]: selectedAttrValue });
      return;
    }

    if (!attributes[parentAttributeName]) return;

    const childOption = variations[selectedAttrKey]?.find(
      (opt: VariationOption) => opt.value === selectedAttrValue,
    );
    if (childOption && (childOption.stock ?? 0) <= 0) return;

    pick({ ...attributes, [selectedAttrKey]: selectedAttrValue });
  }

  // Tồn CÓ THỂ ĐẶT của lựa chọn hiện tại (variant đã chọn, fallback product)
  const selectedStock = useMemo(() => {
    if (selectedVariant) {
      return availableOf(selectedVariant as Record<string, unknown>);
    }
    if (variants.length === 0) {
      return availableOf(product as Record<string, unknown> | null);
    }
    return undefined;
  }, [selectedVariant, variants.length, product]);

  // Ghi tồn từng biến thể để nút tăng ở dòng giỏ biết trần (dòng giỏ BE không trả tồn).
  useEffect(() => {
    if (!productId) return;
    rememberStock(
      variants.length > 0
        ? variants.map((v) => ({
            productId,
            variantId: v.id ?? v.uuid,
            stock: availableOf(v as Record<string, unknown>),
          }))
        : [{ productId, stock: availableOf(product as Record<string, unknown>) }],
    );
  }, [productId, variants, product]);

  // Phần ĐÃ nằm trong giỏ của cùng biến thể phải trừ khỏi tồn mới thêm được.
  const { data: cartData } = useCartQuery();
  const selectedVariantId = selectedVariant?.id ?? selectedVariant?.uuid ?? null;
  const inCartQuantity = quantityInCart(cartData?.items, productId, selectedVariantId);
  const addable = remainingAddable(selectedStock, inCartQuantity);
  const cartLimitReached =
    selectedStock != null && selectedStock > 0 && inCartQuantity > 0 && addable === 0;

  const qtyStep = 1;
  const qtyMin = 1;
  // addable = 0 (đã đủ tồn trong giỏ) ⇒ qtyMax = 0: nút tăng + Thêm giỏ khoá, số hiện qtyMin.
  const qtyMax = selectedStock != null && selectedStock > 0 ? addable : undefined;
  const quantity = qtyMax != null ? Math.max(qtyMin, Math.min(rawQuantity, qtyMax)) : rawQuantity;

  // Reset quantity về min khi đổi lựa chọn
  const [quantityFor, setQuantityFor] = useState(selectedVariant);
  if (quantityFor !== selectedVariant) {
    setQuantityFor(selectedVariant);
    setQuantity(qtyMin);
  }

  const isColorVariant = (title: string) => {
    const t = title.toLowerCase();
    return t === "color" || t.includes("màu") || t === "colour";
  };

  function getColorwayImageUrlForCart(): string | undefined {
    const colorways = productWithVariants?.colorways ?? [];
    if (colorways.length === 0) return undefined;

    const colorKey =
      Object.keys(variations || {}).find(isColorVariant) ??
      allAttrNames.find(isColorVariant) ??
      Object.keys(attributes).find(isColorVariant);
    const activeColorValue = colorKey ? attributes[colorKey] : undefined;

    const colorway = activeColorValue?.trim()
      ? findColorwayByAttributeValue(colorways, activeColorValue)
      : null;
    if (!colorway) return undefined;

    const imgs = getProductImagesFromColorway(colorway);
    const first = imgs[0];
    if (!first) return undefined;
    const path = first.original || first.url || first.thumbnail;
    return path ? getImageUrl(path) : undefined;
  }

  // Giá hiển thị cho cart item (B2B vs retail) — giống generate-cart-item của DSC.
  function resolveDisplayPrice(): number {
    const p = product as
      | {
          product_price?: number;
          product_retail_price?: number;
          promotion_price?: number | null;
        }
      | null
      | undefined;
    if (!p) return 0;
    if (canWholeSalePrice) {
      return Number(p.promotion_price || p.product_price || 0);
    }
    const retail = Number(p.product_retail_price || 0);
    return retail > 0 ? retail : Number(p.product_price || 0);
  }

  // Add to cart — dùng useCartMutation của DSC (payload product_id/variant_id).
  function addToCart() {
    if (!isSelected || !product || cartLimitReached) return;

    setAddToCartLoader(true);
    setTimeout(() => setAddToCartLoader(false), 600);

    const sortedAttributes = sortAttributesByDisplayOrder(attributes);
    const colorwayImageUrl = getColorwayImageUrlForCart();

    const variantId =
      selectedVariant?.id != null
        ? Number(selectedVariant.id)
        : selectedVariant?.uuid != null
          ? Number(selectedVariant.uuid)
          : null;

    const item = {
      id: !Object.keys(sortedAttributes).length
        ? product.id
        : `${product.id}.${Object.values(sortedAttributes).join(".")}`,
      product_id: product.id,
      variant_id: Number.isFinite(variantId) ? variantId : null,
      name: product.name,
      slug: product.slug,
      sku: selectedVariant?.sku ?? (product as { sku?: string }).sku,
      image: colorwayImageUrl ?? (product as { image?: string }).image ?? "",
      price: resolveDisplayPrice(),
      attributes: sortedAttributes,
    };

    updateCart({ item, quantity });
  }

  return {
    allVariations,
    variations,
    selectedVariant,
    attributes,
    selectedParentVariant,
    parentAttributeName,
    childAttributeNames,
    isSelected,
    handleAttribute,

    selectedStock,

    quantity,
    setQuantity,
    qtyStep,
    qtyMin,
    qtyMax,
    inCartQuantity,
    cartLimitReached,

    addToCart,
    addToCartLoader,
  };
}
