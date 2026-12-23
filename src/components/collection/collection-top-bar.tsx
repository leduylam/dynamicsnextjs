import { motion } from "framer-motion";
import Image from "next/image";
import type { Product } from "@framework/types";
export interface CollectionDetail {
  title?: string;
  description?: string;
  name?: string;
  image?: string | null;
  images?: { url: string }[] | null;
  products?: Product[];
}
const CollectionTopBar = ({ data }: { data?: CollectionDetail | null }) => {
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
            src={`${process.env.NEXT_PUBLIC_SITE_URL ?? "https://api.dynamicsportsvn.com"}/${data.image}`}
            alt="Brand Logo"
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
          <li>
            {imagesBanner && imagesBanner[0]?.src && (
              <Image
                src={`${process.env.NEXT_PUBLIC_SITE_URL ?? "https://api.dynamicsportsvn.com"}/${imagesBanner[0].src}`}
                alt="Image 1"
                width={500} // Thay bằng kích thước thực tế
                height={300} // Thay bằng kích thước thực tế
                className="w-full object-cover rounded-lg shadow-md mb-4"
              />
            )}
            {imagesBanner && imagesBanner[3]?.src && (
              <Image
                src={`${process.env.NEXT_PUBLIC_SITE_URL ?? "https://api.dynamicsportsvn.com"}/${imagesBanner[3].src}`}
                alt="Image 1"
                width={500} // Thay bằng kích thước thực tế
                height={300} // Thay bằng kích thước thực tế
                className="w-full object-cover rounded-lg shadow-md"
              />
            )}
          </li>
          <li>
            {imagesBanner && imagesBanner[1]?.src && (
              <Image
                src={`${process.env.NEXT_PUBLIC_SITE_URL ?? "https://api.dynamicsportsvn.com"}/${imagesBanner[1].src}`}
                alt="Image 1"
                width={500} // Thay bằng kích thước thực tế
                height={300} // Thay bằng kích thước thực tế
                className="w-full object-cover rounded-lg shadow-md mb-4"
              />
            )}
            {imagesBanner && imagesBanner[4]?.src && (
              <Image
                src={`${process.env.NEXT_PUBLIC_SITE_URL ?? "https://api.dynamicsportsvn.com"}/${imagesBanner[4].src}`}
                alt="Image 1"
                width={500} // Thay bằng kích thước thực tế
                height={300} // Thay bằng kích thước thực tế
                className="w-full object-cover rounded-lg shadow-md"
              />
            )}
          </li>
          <li className="hidden lg:block">
            {imagesBanner && imagesBanner[2]?.src && (
              <Image
                src={`${process.env.NEXT_PUBLIC_SITE_URL ?? "https://api.dynamicsportsvn.com"}/${imagesBanner[2].src}`}
                alt="Image 1"
                width={500} // Thay bằng kích thước thực tế
                height={300} // Thay bằng kích thước thực tế
                className="w-full object-cover rounded-lg shadow-md mb-4"
              />
            )}
            {imagesBanner && imagesBanner[5]?.src && (
              <Image
                src={`${process.env.NEXT_PUBLIC_SITE_URL ?? "https://api.dynamicsportsvn.com"}/${imagesBanner[5].src}`}
                alt="Image 1"
                width={500} // Thay bằng kích thước thực tế
                height={300} // Thay bằng kích thước thực tế
                className="w-full object-cover rounded-lg shadow-md"
              />
            )}
          </li>
        </ul>
        {/* Related Products */}
        <h3 className="text-2xl font-bold mb-4">{data?.name} COLLECTION</h3>
      </main>
    </div>
  );
};

export default CollectionTopBar;
