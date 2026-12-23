/**
 * Adapter layer: admin-vgd API contract → shape mà các component/page DSC kỳ vọng.
 *
 * admin-vgd luôn bọc response trong `{ success, data }` và đặt tên field khác
 * api-dsc cũ (price vs product_price, colorways vs attributes, image object vs
 * string url...). Lớp này giữ UI/pages DSC nguyên vẹn — chỉ chuẩn hoá data ở
 * ranh giới hook. Mỗi resource có 1 mapper, dùng lại ở mọi hook liên quan.
 *
 * Kiểu `Raw*` = phản hồi THÔ của Resource công khai admin-vgd (đo bằng curl API dev
 * site DSC); kiểu đã chuẩn hoá (`Brand`, `Category`, `Product`, `Banner`, `AuthSession`…)
 * nằm ở `@framework/types`. `[key: string]: unknown` vì mapper trải `...raw` giữ field lạ.
 */
import type {
  AttributeOption,
  AuthSession,
  AuthUser,
  Banner,
  Brand,
  Category,
  LoginResult,
  Product,
  ProductColorAttribute,
  ProductListPage,
  ProductGalleryImage,
  Tag,
} from "@framework/types";
import { isBackendFallbackImage } from "@utils/get-image-url";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/+$/, "");

/** admin-vgd image: string url, hoặc object {url,original,thumbnail}, hoặc vắng. */
export type RawImage =
  | string
  | { url?: string | null; original?: string | null; thumbnail?: string | null }
  | null
  | undefined;

export type RawBrand = {
  id: number | string;
  name: string;
  slug: string;
  image?: RawImage;
  logo?: string | null;
  cover?: string | null;
  background_image?: RawImage;
  [key: string]: unknown;
};

export type RawBanner = {
  id: number | string;
  title?: string | null;
  slug?: string | null;
  link?: string | null;
  image?: RawImage;
  mobile_image?: RawImage;
  [key: string]: unknown;
};

export type RawCategory = {
  id: number | string;
  name: string;
  slug: string;
  parent_id?: number | string | null;
  image?: RawImage;
  icon?: RawImage;
  products_count?: number | null;
  productCount?: number | null;
  tags?: Tag[];
  [key: string]: unknown;
};

type RawColorway = {
  value?: string;
  main_image?: string | null;
  image?: RawImage;
  images?: RawImage[];
};

export type RawProduct = {
  id: number | string;
  name: string;
  slug: string;
  sku?: string | null;
  image?: RawImage;
  images?: RawImage[];
  colorways?: RawColorway[];
  /** Dạng đã chuẩn hoá (cache cũ / payload đi qua adapter hai lần). */
  attributes?: ProductColorAttribute[];
  retail_price?: number | string | null;
  price?: number | string | null;
  sale_price?: number | string | null;
  quantity?: number | null;
  stock?: number | null;
  available_stock?: number | null;
  in_stock?: boolean;
  isNewArrival?: boolean;
  description?: string | null;
  variations?: object | null;
  variants?: unknown;
  brand?: unknown;
  [key: string]: unknown;
};

type RawPaginatorInfo = {
  current_page?: number;
  last_page?: number;
  per_page?: number;
  total?: number;
};

type RawProductList = {
  data?: RawProduct[];
  paginatorInfo?: RawPaginatorInfo;
};

type RawAttribute = {
  name: string;
  code?: string;
  display_name?: string;
  values?: {
    value: string;
    label?: string;
    display_value?: string;
    display_label?: string;
  }[];
};

type RawLogin = {
  access_token?: string;
  remember_me?: boolean;
  remember?: boolean;
  user?: AuthUser | null;
};

/** `/auth/jwt/refresh` luôn trả access_token (thiếu thì BE đã 401). */
type RawRefresh = {
  access_token: string;
  remember_me?: boolean;
  remember?: boolean;
};

type RawOrderItem = {
  id: number | string;
  product_name: string;
  quantity?: number | string | null;
  total?: number | string | null;
};

export type RawOrder = {
  id: number | string;
  order_number?: string | null;
  status?: number | string | null;
  status_label?: string | null;
  created_at?: string | null;
  customer_note?: string | null;
  total?: number | string | null;
  tracking_number?: string | null;
  subtotal?: number | string | null;
  discount_amount?: number | string | null;
  tax_amount?: number | string | null;
  shipping_amount?: number | string | null;
  order_items?: RawOrderItem[] | null;
};

/** Bóc envelope `{ success, data }` của admin-vgd → trả phần `data`. */
export function unwrap<T = unknown>(body: unknown): T {
  if (body && typeof body === "object" && "success" in body && "data" in body) {
    // Envelope admin-vgd: `data` là payload của Resource; T do caller khai theo endpoint.
    return (body as { data: T }).data;
  }
  // Không có envelope (body đã là payload) — T do caller khai theo endpoint.
  return body as T;
}

/** Ghép media path tương đối với SITE_URL; giữ nguyên nếu đã là absolute URL. */
export function joinMedia(path?: string | null): string {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}/${String(path).replace(/^\/+/, "")}`;
}

/** admin-vgd image có thể là string url hoặc object {url,original,thumbnail}. */
export function imageUrl(img: RawImage): string {
  if (!img) return "";
  const url =
    typeof img === "string" ? img : img.url || img.original || img.thumbnail || "";
  // Ảnh thay thế của BE (no-image.png) = "không có ảnh" → "" để UI rơi về placeholder cục bộ.
  return isBackendFallbackImage(url) ? "" : url;
}

// ── HOME ────────────────────────────────────────────────────────────────────

export function adaptBrand(b: RawBrand): Brand {
  // null (không "") khi thiếu ảnh → để `?? placeholder` ở BrandCard kích hoạt,
  // tránh empty-src warning. admin-vgd dsc brands hiện chưa có logo.
  const logo = imageUrl(b?.image) || b?.logo || null;
  const bg = imageUrl(b?.background_image) || b?.cover || logo || null;
  return {
    ...b,
    slug: b?.slug,
    name: b?.name,
    image: { original: logo },
    background_image: { original: bg },
  };
}

export function adaptBanner(b: RawBanner): Banner {
  const img = imageUrl(b?.image);
  // `mobile_image` = ảnh riêng cho màn hình hẹp, admin-vgd phơi ra từ
  // 2026-08-07. Trước đó cột này có dữ liệu thật (7/14 row — TOÀN banner site
  // DSC) mà không endpoint nào trả về, nên `album.mobile` phải lấy tạm ảnh
  // desktop: BannerCard/HeroBlock vốn đã có sẵn nhánh mobile/desktop, chỉ thiếu
  // đúng nguồn ảnh. Không có ảnh mobile ⇒ vẫn rơi về desktop như cũ.
  const mobileImg = imageUrl(b?.mobile_image) || img;
  return {
    id: b?.id,
    title: b?.title,
    url: b?.link ?? b?.slug ?? "",
    // HeroBlock/index map album.mobile|desktop qua joinMedia (đã absolute-safe).
    album: { mobile: mobileImg, desktop: img },
    image: { original: img },
  };
}

export function adaptCategory(c: RawCategory): Category {
  return {
    ...c,
    name: c?.name,
    slug: c?.slug,
    image: imageUrl(c?.image),
    icon: typeof c?.icon === "string" ? c.icon : imageUrl(c?.icon),
    productCount: c?.products_count ?? c?.productCount ?? 0,
    tags: c?.tags ?? [],
  };
}

/** Category phẳng từ API (admin-vgd): có parent_id để dựng cây. */
export type FlatCategory = {
  id: number | string;
  parent_id?: number | string | null;
  name?: string;
  slug?: string;
  [key: string]: unknown;
};

/** Node cây: thêm `subCategory` (key mà header-menu/mega-menu đọc). */
export type CategoryTreeNode<T extends FlatCategory = FlatCategory> = T & {
  subCategory: CategoryTreeNode<T>[];
};

/**
 * Dựng cây phân cấp từ danh sách phẳng theo `parent_id`. Node có parent_id rỗng
 * (null/0) hoặc parent không nằm trong tập → root. Giữ nguyên thứ tự đầu vào
 * (API đã sort theo sort_order), không mutate input.
 */
export function buildCategoryTree<T extends FlatCategory>(
  flat: T[],
): CategoryTreeNode<T>[] {
  const byId = new Map<T["id"], CategoryTreeNode<T>>();
  for (const raw of flat) {
    byId.set(raw.id, { ...raw, subCategory: [] });
  }

  const roots: CategoryTreeNode<T>[] = [];
  for (const node of byId.values()) {
    const parentId = node.parent_id;
    const parent =
      parentId != null && parentId !== 0
        ? byId.get(parentId as T["id"])
        : undefined;
    if (parent) {
      parent.subCategory.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots;
}

// ── PRODUCT ───────────────────────────────────────────────────────────────────

export function adaptProductCard(p: RawProduct): Product {
  const mainImg = imageUrl(p?.image);
  const attributes: ProductColorAttribute[] = Array.isArray(p?.colorways)
    ? p.colorways.map((c) => ({
        value: c?.value,
        image: imageUrl(c?.main_image) || imageUrl(c?.image) || imageUrl(c?.images?.[0]),
      }))
    : Array.isArray(p?.attributes)
      ? p.attributes
      : [];
  // admin-vgd: retail_price (guest) + price (B2B authorized); stock|available_stock.
  // BE null-hoá giá khi chưa authorized (canViewAnyPrice) — GIỮ null để UI ẩn giá
  // / hiện "Login to view price", KHÔNG ép 0 (0 hiển thị như giá thật gây hiểu lầm).
  const retailRaw = p?.retail_price ?? p?.price;
  const priceRaw = p?.price ?? p?.retail_price;
  const retail = retailRaw != null ? Number(retailRaw) : null;
  const price = priceRaw != null ? Number(priceRaw) : null;
  const sale = p?.sale_price != null ? Number(p.sale_price) : null;
  const quantity =
    p?.quantity ?? p?.stock ?? p?.available_stock ?? (p?.in_stock ? 1 : 0);
  return {
    ...p,
    id: p?.id,
    name: p?.name,
    slug: p?.slug,
    sku: p?.sku,
    quantity,
    // Cờ của BE (tồn có thể đặt > 0) thắng; thiếu cờ thì suy từ quantity.
    in_stock: typeof p?.in_stock === "boolean" ? p.in_stock : Number(quantity) > 0,
    image: mainImg,
    attributes,
    new: p?.isNewArrival ? 1 : 0,
    // ⚠ Tier wholesale (price) vs retail (retail_price). pricing_tier + price_lists
    // quyết định giá B2B thật — map trực tiếp field admin-vgd; xác nhận lại sau.
    product_price: price,
    product_retail_price: retail,
    // null (không undefined) để getServerSideProps serialize được.
    promotion_price:
      sale && sale > 0 && retail != null && sale < retail ? sale : null,
  };
}

export function adaptProductDetail(p: RawProduct): Product {
  const base = adaptProductCard(p);
  // ProductResource không trả `gallery` (chỉ `images`) — nhánh `p.gallery` cũ là nhánh chết, đã bỏ.
  const rawGallery: RawImage[] = Array.isArray(p?.images) ? p.images : [];
  const gallery: ProductGalleryImage[] | undefined = rawGallery.length
    ? rawGallery.map((g) => ({
        original: imageUrl(g),
        thumbnail:
          typeof g === "object" ? g?.thumbnail || imageUrl(g) : imageUrl(g),
        url: imageUrl(g),
      }))
    : base.gallery;
  return {
    ...base,
    description: p?.description ?? "",
    content: p?.description ?? "",
    gallery,
    variations: p?.variations ?? null,
    variants: p?.variants ?? null,
    brand: p?.brand ?? null,
  };
}

export function adaptProductList(body: unknown): ProductListPage {
  const payload = unwrap<RawProductList | null | undefined>(body); // { data, paginatorInfo }
  const items = (payload?.data ?? []).map(adaptProductCard);
  const pg = payload?.paginatorInfo ?? {};
  return {
    data: items,
    products: items,
    current_page: pg.current_page ?? 1,
    last_page: pg.last_page ?? 1,
    per_page: pg.per_page ?? items.length,
    total: pg.total ?? items.length,
  };
}

/** admin-vgd trả mảng phẳng (new-arrival/featured/related). */
export function adaptProductArray(body: unknown): Product[] {
  return unwrap<RawProduct[]>(body).map(adaptProductCard);
}

/**
 * admin-vgd attributes: [{ name, code, display_name, values: [{ value, label, display_label }] }]
 * → mảng phẳng [{ id, name, code, display_name, value, label, display_label }].
 * `name`/`value` canonical (key lọc gửi BE); `display_*` theo locale, thiếu dịch = canonical.
 */
export function adaptAttributes(body: unknown): AttributeOption[] {
  const attrs = unwrap<RawAttribute[] | null | undefined>(body) ?? [];
  return attrs.flatMap((attr) =>
    (attr?.values ?? []).map((v, i) => ({
      id: `${attr?.code ?? attr?.name}-${v?.value ?? i}`,
      name: attr?.name,
      code: attr?.code,
      display_name: attr?.display_name ?? attr?.name,
      value: v?.value,
      label: v?.label ?? v?.display_value ?? v?.value,
      display_label: v?.display_label ?? v?.label ?? v?.display_value ?? v?.value,
    })),
  );
}

// ── AUTH ─────────────────────────────────────────────────────────────────────

export function adaptLogin(body: unknown): LoginResult {
  const d = unwrap<RawLogin | null | undefined>(body);
  return {
    access_token: d?.access_token,
    context: "client",
    remember: d?.remember_me ?? d?.remember ?? false,
    // roles undefined khi login response gọn → handleLoginSuccess sẽ gọi /me.
    user: d?.user ?? null,
    roles: d?.user?.roles,
    permissions: d?.user?.permissions,
  };
}

export function adaptMe(body: unknown): AuthSession {
  const d = unwrap<AuthUser>(body);
  return {
    user: d,
    roles: d?.roles ?? [],
    permissions: d?.permissions ?? [],
  };
}

export function adaptRefresh(body: unknown) {
  const d = unwrap<RawRefresh>(body);
  return {
    access_token: d?.access_token,
    remember: d?.remember_me ?? d?.remember ?? false,
  };
}

// ── ORDER ────────────────────────────────────────────────────────────────────

/**
 * OrderResource.status (int, OrderConstants BE) → màu badge bảng Orders.
 * Label hiển thị lấy `status_label` BE trả sẵn — chỉ map màu ở đây.
 */
const ORDER_STATUS_CLASS: Record<number, string> = {
  1: "bg-yellow-100 text-yellow-800", // pending payment
  2: "bg-blue-100 text-blue-800", // processing
  3: "bg-blue-100 text-blue-800", // packed
  4: "bg-indigo-100 text-indigo-800", // awaiting pickup
  5: "bg-indigo-100 text-indigo-800", // in transit
  6: "bg-green-100 text-green-800", // completed
  7: "bg-gray-200 text-gray-700", // cancelled
  8: "bg-red-100 text-red-800", // failed
  9: "bg-amber-100 text-amber-800", // returned
};

function formatOrderDate(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? String(iso) : d.toLocaleDateString("en-GB");
}

/** OrderResource (list) → OrderSummary mà OrdersTable render (shape api-dsc cũ). */
export function adaptOrderSummary(o: RawOrder) {
  return {
    id: o?.id,
    order_code: o?.order_number ?? String(o?.id ?? ""),
    created_at: formatOrderDate(o?.created_at),
    publish: {
      name: o?.status_label || "Pending",
      className: ORDER_STATUS_CLASS[Number(o?.status)] ?? "bg-gray-100 text-gray-700",
    },
    memo: o?.customer_note ?? "",
    grand_total: Number(o?.total ?? 0),
  };
}

/**
 * OrderResource (detail) → shape OrderDetails component (order_items + grand_total + memo).
 * Kèm 4 cột tiền của StorefrontOrderResource để màn chi tiết hiện đúng cấu thành
 * (`grand_total` = `total` đã gồm ship, KHÔNG dùng lại làm sub total).
 */
export function adaptOrderDetail(o: RawOrder) {
  return {
    ...adaptOrderSummary(o),
    tracking_number: o?.tracking_number ?? "",
    subtotal: Number(o?.subtotal ?? 0),
    discount_amount: Number(o?.discount_amount ?? 0),
    tax_amount: Number(o?.tax_amount ?? 0),
    shipping_amount: Number(o?.shipping_amount ?? 0),
    order_items: (o?.order_items ?? []).map((it) => ({
      id: it?.id,
      product_name: it?.product_name,
      quantity: Number(it?.quantity ?? 0),
      total: Number(it?.total ?? 0),
    })),
  };
}
