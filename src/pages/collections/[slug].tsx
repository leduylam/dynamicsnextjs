import Container from "@components/ui/container";
import Layout from "@components/layout/layout";
import CollectionTopBar from "@components/collection/collection-top-bar";
import { GetServerSideProps } from "next";
import { findCollecitonBySlug } from "@framework/collecttion/get-all-collection";
import { useEffect, useState } from "react";
import { Product } from "@framework/types";
import ProductCard from "@components/product/product-card";
import { isAxiosError } from "axios";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";

export default function Collections({ collection }: any) {
  const [products, setProducts] = useState<Product[]>([])
  useEffect(() => {
    if (collection?.products) {
      setProducts(collection.products);
    }
  }, [collection])
  return (
    <div className="border-t-2 border-borderBottom">
      <Container>
        <div className={`flex pt-8 pb-16 lg:pb-20`}>
          <div className="w-full">
            <CollectionTopBar data={collection} />
            <div className={`grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-3 lg:gap-x-5 xl:gap-x-7 gap-y-3 xl:gap-y-5 2xl:gap-y-8`}>
              {products.length > 0 ? (
                products.map((product) => (
                  <ProductCard
                    key={`product--key${product.id}`}
                    product={product}
                    variant="grid"
                  />
                ))
              ) : (
                <p>Loading...</p>
              )}
            </div>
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

  return {
    props: {
      ...(await serverSideTranslations(locale!, ["common", "forms", "footer"])),
      collection,
    },
  };
};
