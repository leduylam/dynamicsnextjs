import { motion } from "framer-motion";
import Image from "next/image";
import { useTranslation } from "next-i18next";

// Khớp PublicCollectionResource (admin-vgd, GET /api/v1/collections/{slug}). API KHÔNG trả
// mảng ảnh banner lẫn sản phẩm lồng — chỉ `product_ids`; ảnh là URL tuyệt đối.
export interface CollectionDetail {
  id: number;
  name: string;
  slug: string;
  short_description?: string | null;
  hero_image?: string | null;
  hero_title?: string | null;
  hero_subtitle?: string | null;
  products_count?: number;
  product_ids?: number[];
}

const CollectionTopBar = ({ data }: { data?: CollectionDetail | null }) => {
  const { t } = useTranslation("common");
  const collectionName = data?.name ?? "";
  const title = data?.hero_title || collectionName;
  const description = data?.hero_subtitle || data?.short_description;

  return (
    <div className="min-h-screen text-gray-900">
      {/* Header with Logo */}
      {data?.hero_image && (
        <header className="py-6 px-10 bg-white shadow-md flex justify-center">
          <Image
            src={data.hero_image}
            alt={t("text-collection-logo-alt", { name: collectionName })}
            width={150}
            height={50}
          />
        </header>
      )}

      {/* Title */}
      <main className="flex flex-col items-center text-center py-10 px-6">
        <div className="mb-20 w-2/3">
          <motion.h2
            className="text-4xl font-extrabold mb-6"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            {title}
          </motion.h2>
          <motion.p
            className="text-base mb-6"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            {description}
          </motion.p>
        </div>

        {/* Related Products */}
        <h3 className="text-2xl font-bold mb-4">
          {t("text-collection-heading", { name: collectionName })}
        </h3>
      </main>
    </div>
  );
};

export default CollectionTopBar;
