import Container from "@components/ui/container";
import Layout from "@components/layout/layout";
import CollectionTopBar, { CollectionDetail } from "@components/collection/collection-top-bar";
import { GetServerSideProps } from "next";
import { findCollecitonBySlug } from "@framework/collecttion/get-all-collection";
import { isAxiosError } from "axios";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";

export default function Collections({ collection }: { collection?: CollectionDetail | null }) {
  const { t } = useTranslation("common");
  // API chỉ trả product_ids (chưa có thẻ sản phẩm) ⇒ chỉ báo "chưa có sản phẩm" khi thật sự rỗng.
  const isEmpty = (collection?.product_ids ?? []).length === 0;
  return (
    <div className="border-t-2 border-borderBottom">
      <Container>
        <div className={`flex pt-8 pb-16 lg:pb-20`}>
          <div className="w-full">
            <CollectionTopBar data={collection} />
            <div className={`grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-3 lg:gap-x-5 xl:gap-x-7 gap-y-3 xl:gap-y-5 2xl:gap-y-8`}>
              {isEmpty && (
                <p className="col-span-full text-center text-body">{t("text-collection-empty")}</p>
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
