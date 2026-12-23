import Link from "@components/ui/link";
import Image from "next/image";
import { useWindowSize } from "@utils/use-window-size";
import cn from "classnames";
import { LinkProps } from "next/link";
import { useSsrCompatible } from "@utils/use-ssr-compatible";
import { motion } from "framer-motion";
import { useState } from "react";
import type { Banner } from "@framework/types";
import { joinMedia } from "@framework/utils/adapt";
type BannerImageSize = { url: string; width: number; height: number };

/** Banner đã dựng sẵn ảnh mobile/desktop kèm kích thước (hero-block + trang chủ map từ `Banner`). */
export type BannerCardData = {
  id: number | string;
  title?: string | null;
  slug: string;
  image: { mobile: BannerImageSize; desktop: BannerImageSize };
};

const BANNER_RATIO = 800 / 1800;

/**
 * Map `Banner` (sau `adaptBanner`) → `BannerCardData`. Dùng chung hero-block + trang chủ.
 * `album.mobile/desktop` đã là URL tuyệt đối → `joinMedia` giữ nguyên (absolute-safe);
 * KHÔNG tự ghép `${siteUrl}/${...}` → double-prefix.
 */
export function toBannerCardData(banner: Banner): BannerCardData {
  return {
    id: banner.id,
    title: banner.title,
    slug: banner.url,
    image: {
      mobile: {
        url: joinMedia(banner?.album?.mobile),
        width: 768,
        height: Math.round(768 * BANNER_RATIO),
      },
      desktop: {
        url: joinMedia(banner?.album?.desktop),
        width: 1800,
        height: 800,
      },
    },
  };
}

interface BannerProps {
  banner: BannerCardData;
  variant?: "rounded" | "default";
  effectActive?: boolean;
  className?: string;
  classNameInner?: string;
  href: LinkProps["href"];
  disableBorderRadius?: boolean;
}

export default function BannerCard({
  banner,
  className,
  variant = "rounded",
  effectActive = false,
  classNameInner,
  href,
  disableBorderRadius = false,
}: BannerProps) {
  const { width } = useSsrCompatible(useWindowSize(), {
    width: 0,
    height: 0,
  });
  const { title, image } = banner;
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={cn("mx-auto", className)}>
      <Link
        href={href}
        className={cn(
          "h-full group flex justify-center relative overflow-hidden",
          classNameInner
        )}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={loaded ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className={cn("bg-gray-300 object-cover", {
            "rounded-md": variant === "rounded" && !disableBorderRadius,
          })}
        >
          <Image
            src={width < 768 ? image.mobile.url : image.desktop.url}
            width={width < 768 ? image.mobile.width : image.desktop.width}
            height={width < 768 ? image.mobile.height : image.desktop.height}
            alt={title ?? ""}
            quality={100}
            className="h-auto object-cover"
            onLoad={() => setLoaded(true)}
            loading="eager"
            priority={false}
          />
        </motion.div>

        {effectActive && (
          <div className="absolute top-0 ltr:-left-[100%] rtl:-right-[100%] h-full w-1/2 z-5 block transform ltr:-skew-x-12 rtl:skew-x-12 bg-gradient-to-r from-transparent to-white opacity-40 ltr:group-hover:animate-shine rtl:group-hover:animate-shineRTL" />
        )}
      </Link>
    </div>
  );
}
