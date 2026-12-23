import { motion } from "framer-motion";
import Image from "next/image";
import { useTranslation } from "next-i18next";
import type { Product } from "@framework/types";
export interface CollectionDetail {
  title?: string;
  description?: string;
  name?: string;
  image?: string | null;
  images?: { url: string }[] | null;
  products?: Product[];
}

const imageUrl = (path: string) =>
  `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://api.dynamicsportsvn.com"}/${path}`;

// Ảnh banner xếp 3 cột: mỗi cột 2 ảnh theo chỉ số (0,3) (1,4) (2,5).
const COLUMNS = [
  { indexes: [0, 3], className: "" },
  { indexes: [1, 4], className: "" },
  { indexes: [2, 5], className: "hidden lg:block" },
];

const CollectionTopBar = ({ data }: { data?: CollectionDetail | null }) => {
  const { t } = useTranslation("common");
  const collectionName = data?.name ?? data?.title ?? "";
  // Dữ liệu suy ra từ props — tính lúc render, không qua state/effect.
  const imagesBanner = (data?.images ?? []).map((image, index) => ({
    id: index + 1,
    src: image.url,
  }));

  return (
    <div className="min-h-screen text-gray-900">
      {/* Header with Logo */}
      {data?.image && (
        <header className="py-6 px-10 bg-white shadow-md flex justify-center">
          <Image
            src={imageUrl(data.image)}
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
            {data?.title}
          </motion.h2>
          <motion.p
            className="text-base mb-6"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            {data?.description}
          </motion.p>
        </div>

        {/* Image Section */}
        <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {COLUMNS.map((column) => (
            <li key={column.indexes[0]} className={column.className || undefined}>
              {column.indexes.map((index, position) => {
                const src = imagesBanner[index]?.src;
                if (!src) return null;
                return (
                  <Image
                    key={index}
                    src={imageUrl(src)}
                    alt={t("text-collection-image-alt", {
                      name: collectionName,
                      index: index + 1,
                    })}
                    width={500}
                    height={300}
                    className={`w-full object-cover rounded-lg shadow-md${position === 0 ? " mb-4" : ""}`}
                  />
                );
              })}
            </li>
          ))}
        </ul>
        {/* Related Products */}
        <h3 className="text-2xl font-bold mb-4">
          {t("text-collection-heading", { name: data?.name ?? "" })}
        </h3>
      </main>
    </div>
  );
};

export default CollectionTopBar;
