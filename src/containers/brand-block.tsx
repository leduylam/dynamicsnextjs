import Card from "@components/common/card";
import SectionHeader from "@components/common/section-header";
import Carousel from "@components/ui/carousel/carousel";
import { SwiperSlide } from "swiper/react";
import CardRoundedLoader from "@components/ui/loaders/card-rounded-loader";
import { ROUTES } from "@utils/routes";
import Alert from "@components/ui/alert";
import { Brand } from "@framework/types";
import { useBrandsQuery } from "@framework/brand/get-all-brands";
import React, { useMemo } from "react";

interface BrandProps {
  sectionHeading: string;
  className?: string;
  showName?: boolean;
  demoVariant?: "ancient";
  disableBorderRadius?: boolean;
}

/** Brand đã bóc logo về chuỗi URL cho `Card` (`Brand.image` là object `{ original }`). */
type BrandCardItem = Pick<Brand, "id" | "name" | "slug"> & {
  image: string | null;
};

function safeParseImage(image: unknown): string | null {
  if (!image || image === "undefined") return null;

  if (typeof image === "string") {
    try {
      const parsed = JSON.parse(image);
      return parsed?.original || parsed || null;
    } catch {
      return image;
    }
  }

  // adaptBrand trả object { original: url } — Card <Image src> cần STRING, nếu
  // truyền object next/image sẽ vỡ ảnh. Extract .original (hoặc .url) ra string.
  if (typeof image !== "object") return null;
  const o = image as { original?: string | null; url?: string | null };
  return o.original ?? o.url ?? null;
}

function mapBrandByLocale(brand: Brand): BrandCardItem {
  const logo = safeParseImage(brand.image);
  return {
    id: brand.id,
    name: brand?.name || "",
    slug: brand?.slug || "",
    image: logo || null,
  };
}

const BrandBlock: React.FC<BrandProps> = React.memo(
  ({
    className = "mb-11 md:mb-11 lg:mb-12 xl:mb-14 lg:pb-1 xl:pb-0",
    sectionHeading,
    showName = true,
    demoVariant,
    disableBorderRadius = false,
  }) => {
    const breakpoints = useMemo(
      () => ({
        "1720": {
          slidesPerView: 8,
          spaceBetween: demoVariant === "ancient" ? 8 : 28,
        },
        "1400": {
          slidesPerView: 6,
          spaceBetween: demoVariant === "ancient" ? 8 : 28,
        },
        "1025": {
          slidesPerView: 6,
          spaceBetween: demoVariant === "ancient" ? 8 : 20,
        },
        "768": {
          slidesPerView: 5,
          spaceBetween: demoVariant === "ancient" ? 8 : 20,
        },
        "500": {
          slidesPerView: 4,
          spaceBetween: demoVariant === "ancient" ? 8 : 20,
        },
        "0": {
          slidesPerView: 3,
          spaceBetween: demoVariant === "ancient" ? 8 : 12,
        },
      }),
      [demoVariant],
    );

    const { data, isLoading, error } = useBrandsQuery({
      limit: 8,
      demoVariant,
    });

    const brands = useMemo(() => {
      // Lọc brand không có logo (vd AHEAD/Titleist chưa upload) để carousel không
      // hiện icon ảnh vỡ. Card <Image src> cần URL hợp lệ.
      return (
        data?.brands
          .map((brand) => mapBrandByLocale(brand))
          .filter((b) => !!b.image) ?? []
      );
    }, [data?.brands]);
    return (
      <div className={className}>
        <SectionHeader sectionHeading={sectionHeading} />
        {error ? (
          <Alert message={error?.message} />
        ) : (
          <Carousel
            breakpoints={breakpoints}
            buttonGroupClassName="-mt-4 md:-mt-5 xl:-mt-7"
            autoplay={{
              delay: 4000,
            }}
          >
            {isLoading && !data
              ? Array.from({ length: 10 }).map((_, idx) => (
                  <SwiperSlide key={idx}>
                    <CardRoundedLoader uniqueKey={`category-${idx}`} />
                  </SwiperSlide>
                ))
              : brands?.map((brand) => (
                  <SwiperSlide key={`brand--key${brand.id}`}>
                    <Card
                      showName={showName}
                      item={brand}
                      variant="rounded"
                      size="medium"
                      href={{
                        pathname: ROUTES.SEARCH,
                        query: { brand: brand.slug },
                      }}
                      imgSize="large"
                      disableBorderRadius={disableBorderRadius}
                    />
                  </SwiperSlide>
                ))}
          </Carousel>
        )}
      </div>
    );
  },
);

BrandBlock.displayName = "BrandBlock";

export default BrandBlock;
