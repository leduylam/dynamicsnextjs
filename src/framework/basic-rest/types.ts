import { QueryKey } from "@tanstack/react-query";

export type CollectionsQueryOptionsType = {
  text?: string;
  collection?: string;
  status?: string;
  limit?: number;
};

export type CategoriesQueryOptionsType = {
  text?: string;
  category?: string;
  status?: string;
  limit?: number;
  demoVariant?: "ancient";
};
export type ProductsQueryOptionsType = {
  type: string;
  text?: string;
  category?: string;
  status?: string;
  limit?: number;
};
export type QueryOptionsType = {
  text?: string;
  slug?: string | string[];
  /** Lọc theo collection (slug gốc) — BE `products/list?collection_slug=`; không gửi sort ⇒ thứ tự theo position. */
  collection_slug?: string;
  category?: string;
  status?: string;
  limit?: number;
  page?: number;
  actions?: "filters";
  params?: { [anyProps: string]: string };
};
export type QueryBannerType = {
  text?: string;
  category?: string;
  status?: string;
  limit?: number;
  demoVariant?: "ancient";
};

export type QueryParamsType = {
  queryKey: QueryKey;
  pageParam?: string;
};
export type Attachment = {
  id: string | number;
  thumbnail: string;
  original: string;
};
export type Category = {
  id: number | string;
  name: string;
  slug: string;
  details?: string;
  /** URL ảnh đã chuẩn hoá bởi `adaptCategory` (chuỗi rỗng khi BE không có ảnh). */
  image?: string;
  icon?: string;
  products?: Product[];
  productCount?: number;
  tags?: Tag[];
};
export type Collection = {
  id: number | string;
  name: string;
  slug: string;
  details?: string;
  image?: Attachment;
  icon?: string;
  products?: Product[];
  productCount?: number;
};
/** Ảnh brand sau chuẩn hoá: `original` null khi BE chưa có logo (để `?? placeholder` kích hoạt). */
export type BrandImage = { original: string | null };
export type Brand = {
  id: number | string;
  name: string;
  slug: string;
  image?: BrandImage;
  background_image?: BrandImage;
  [key: string]: unknown;
};
/** Nút menu danh mục (header / mega-menu / menu mobile): cây `buildCategoryTree` — con ở `subCategory`. */
export type CategoryNode = {
  id: number | string;
  slug: string;
  name: string;
  subCategory?: CategoryNode[];
  sub_category?: CategoryNode[];
};
/** Banner sau chuẩn hoá (`adaptBanner`): ảnh mobile/desktop tách riêng. */
export type Banner = {
  id: number | string;
  title?: string | null;
  url: string;
  album: { mobile: string; desktop: string };
  image: { original: string };
};
export type Tag = {
  id: string | number;
  name: string;
  slug: string;
};
/** Vai trò từ `/auth/jwt/me`: BE trả mảng tên (string); chấp nhận object `{slug,name}` cho login response gọn. */
export type AuthRole = string | { slug?: string | null; name?: string | null };
/** Hồ sơ user đăng nhập — `AuthMeResource` của admin-vgd (chỉ field storefront dùng; còn lại lọt qua index). */
export type AuthUser = {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  pricing_tier?: string | null;
  roles?: AuthRole[];
  permissions?: string[];
  [key: string]: unknown;
};
/** Phiên đăng nhập đã chuẩn hoá: `adaptMe` (và `adaptLogin` khi login trả đủ user). */
export type AuthSession = {
  user: AuthUser;
  roles: AuthRole[];
  permissions: string[];
};
/** Kết quả đăng nhập: `roles` undefined khi login response gọn ⇒ `handleLoginSuccess` gọi /me. */
export type LoginResult = {
  access_token?: string;
  context: "client";
  remember: boolean;
  user: AuthUser | null;
  roles?: AuthRole[];
  permissions?: string[];
};
/** Một giá trị thuộc tính lọc (màu/size…) — mảng phẳng `adaptAttributes` từ `/products/attributes`. */
export type AttributeOption = {
  id: string;
  name: string;
  code?: string;
  display_name?: string;
  value: string;
  label?: string;
  display_label?: string;
};
export type ProductGalleryImage = { original: string; thumbnail: string; url: string };
/** Màu hiển thị trên thẻ sản phẩm — `adaptProductCard` chuẩn hoá từ `colorways` của BE. */
export type ProductColorAttribute = { value?: string; image?: string };
export type Product = {
  id: number | string;
  name: string;
  slug: string;
  /** null khi BE ẩn giá (guest chưa được xem giá) — UI hiện "Login to view price", không ép 0. */
  product_price: number | null;
  promotion_price?: number | null;
  new?: number;
  quantity: number;
  /** Còn hàng có thể đặt — cờ `in_stock` của BE, chuẩn hoá ở `adaptProduct`. */
  in_stock?: boolean;
  product_retail_price?: number | null;
  image: string;
  sku?: string | null;
  gallery?: ProductGalleryImage[];
  category?: Category;
  tag?: Tag[];
  tags?: Tag[];
  description?: string | null;
  content?: string | null;
  variations?: object | null;
  product_categories?: Pick<Category, "id" | "slug" | "name">[];
  [key: string]: unknown;
  isNewArrival?: boolean;
  attributes?: ProductColorAttribute[];
};
/** Một trang danh sách sản phẩm đã chuẩn hoá (`adaptProductList`, và trang đơn của related). */
export type ProductListPage = {
  data: Product[];
  products: Product[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};
export type OrderItem = {
  id: number | string;
  product_name: string;
  total: number;
  quantity: number;
};
export type Order = {
  id: string | number;
  name: string;
  slug: string;
  order_items: OrderItem[];
  grand_total: number;
  tracking_number: string;
  customer: {
    id: number;
    email: string;
  };
  shipping_fee: number;
  memo: string;
};
