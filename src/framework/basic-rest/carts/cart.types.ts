/**
 * Dòng giỏ hàng phía storefront: vừa là "item nháp" gửi lên `/cart/items`
 * (id = `${product.id}.${thuộc tính}`), vừa là dòng đã adapt từ server (`AdaptedCartItem`).
 */
export interface Item {
  id: string | number;
  price: number;
  quantity?: number;
  product_id?: number | string;
  variant_id?: number | null;
  name: string;
  slug: string;
  sku?: string;
  image: string;
  attributes: Record<string, unknown>;
  unit?: string | null;
  product_price?: number;
  promotion_price?: number | null;
  itemTotal?: number;
  [key: string]: unknown;
}
