import Container from "@components/ui/container";
import Layout from "@components/layout/layout";
import CollectionTopBar, { CollectionDetail } from "@components/collection/collection-top-bar";
import { GetServerSideProps } from "next";
import { findCollecitonBySlug } from "@framework/collecttion/get-all-collection";
import { isAxiosError } from "axios";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { QueryClient, dehydrate } from "@tanstack/react-query";
import { ProductGrid } from "@components/product/product-grid";
import { API_ENDPOINTS } from "@framework/utils/api-endpoints";
import { fetchProducts } from "@framework/product/get-all-products";

export default function Collections({ collection }: { collection?: CollectionDetail | null }) {
  const { t } = useTranslation("common");
  // Thẻ sản phẩm lấy qua products/list?collection_slug= (show chỉ trả product_ids) ⇒ rỗng khi không có id nào.
  const isEmpty = (collection?.product_ids ?? []).length === 0;
  return (
    <div className="border-t-2 border-borderBottom">
      <Container>
        <div className={`flex pt-8 pb-16 lg:pb-20`}>
          <div className="w-full">
            <CollectionTopBar data={collection} />
            {isEmpty ? (
              <p className="text-center text-body">{t("text-collection-empty")}</p>
            ) : (
              // slug: undefined chặn ProductGrid trộn `slug` của route vào category_slug.
              <ProductGrid queryOptions={{ slug: undefined, collection_slug: collection?.slug }} />
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}

Collections.Layout = Layout;

export const getServerSideProps: GetServerSideProps = async ({ params, locale }) => {
  const slug = params?.slug as string | undefined;
  if (!slug) return { notFound: true };

  let collection;
  try {
    collection = await findCollecitonBySlug({ slug });
  } catch (error) {
    // Slug không tồn tại ⇒ 404 thật; lỗi khác (mạng, 5xx) để Next trả 500, không dựng trang rỗng.
    if (isAxiosError(error) && error.response?.status === 404) return { notFound: true };
    throw error;
  }
  if (!collection) return { notFound: true };

  // Prefetch trang đầu cho khách vãng lai (giá do client lấy sau khi có phiên — như trang category).
  // Lỗi list không làm hỏng trang: prefetch nuốt lỗi, client tự fetch lại và hiện trạng thái lỗi của lưới.
  const queryClient = new QueryClient();
  if ((collection.product_ids ?? []).length > 0) {
    await queryClient.prefetchInfiniteQuery({
      queryKey: [API_ENDPOINTS.PRODUCTS, { collection_slug: collection.slug, limit: 8, locale }, null],
      queryFn: ({ pageParam = 1, queryKey }) => fetchProducts({ pageParam, queryKey, token: null }),
      initialPageParam: 1,
      staleTime: 1000 * 60 * 5,
    });
  }

  return {
    props: {
      ...(await serverSideTranslations(locale!, ["common", "forms", "footer"])),
      dehydratedState: dehydrate(queryClient),
      collection,
    },
  };
};
