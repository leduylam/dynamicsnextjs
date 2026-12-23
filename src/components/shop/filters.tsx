import React, { useMemo } from "react";
import { BrandFilter } from "./brand-filter";
import { FilteredItem } from "./filtered-item";
import { useRouter } from "next/router";
import { useTranslation } from "next-i18next";
import isEmpty from "lodash/isEmpty";
import { SizeFilter } from "./size-filter";
import { useSizeQuery } from "@framework/product/get-all-size";
import groupBy from "lodash/groupBy";
type Props = { slug?: string };
export const ShopFilters: React.FC<Props> = React.memo(({ slug }) => {
  const router = useRouter();
  const { t } = useTranslation("common");
  const { pathname, query } = router;
  const isCategoryRoute = pathname?.startsWith("/categories");
  const { data } = useSizeQuery({ ...(slug ? { slug } : {}), ...query });
  // Nhóm theo `code` ổn định (không theo tên đã dịch); nhãn nhóm = display_name.
  const variations = useMemo(
    () => groupBy(data ?? [], (a: { code?: string; name: string }) => a.code ?? a.name),
    [data]
  );
  const activeFilterTags = useMemo(() => {
    const entries = Object.entries(query).filter(
      ([key]) => !(isCategoryRoute && key === "slug")
    );
    const tags: { key: string; value: string }[] = [];
    entries.forEach(([key, raw]) => {
      if (Array.isArray(raw)) {
        raw.forEach((item) => {
          const value = String(item).trim();
          if (value) {
            value
              .split(",")
              .map((v) => v.trim())
              .filter(Boolean)
              .forEach((v) => tags.push({ key, value: v }));
          }
        });
      } else if (typeof raw === "string") {
        raw
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean)
          .forEach((v) => tags.push({ key, value: v }));
      }
    });
    return tags;
  }, [isCategoryRoute, query]);
  return (
    <div className="pt-1">
      <div className="block border-b border-gray-300 pb-7 mb-7">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="font-semibold text-heading text-xl md:text-2xl">
            {t("text-filters")}
          </h2>
          <button
            className="flex-shrink text-xs mt-0.5 transition duration-150 ease-in focus:outline-none hover:text-heading"
            aria-label={t("text-clear-all")}
            onClick={() => {
              router.push(pathname);
            }}
          >
            {t("text-clear-all")}
          </button>
        </div>
        {!isEmpty(activeFilterTags) && (
        <div className="flex flex-wrap -m-1.5 pt-2">
            {activeFilterTags.map(({ key, value }, idx) => (
              <FilteredItem itemKey={key} itemValue={value} key={`${key}-${value}-${idx}`} />
              ))}
        </div>
        )}
      </div>

      {/* <CategoryFilter /> */}
      <BrandFilter slug={slug} />
      {/* <PriceFilter /> */}
      {/* <ColorFilter /> */}
      {Object.keys(variations).map((code) => (
        <SizeFilter
          key={code}
          code={code}
          title={variations[code][0]?.display_name ?? variations[code][0]?.name}
          items={variations[code]}
        />
      ))}
    </div>
  );
});

ShopFilters.displayName = 'ShopFilters';
