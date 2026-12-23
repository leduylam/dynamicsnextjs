import { CheckBox } from "@components/ui/checkbox";
import { useBrandsQuery } from "@framework/brand/get-all-brands";
import { useRouter } from "next/router";
import React from "react";
import { useTranslation } from "next-i18next";

export const BrandFilter = ({ slug }: { slug?: string }) => {
  const { t } = useTranslation("common");
  const router = useRouter();
  const { pathname, query } = router;
  // Truyền search text (search page) để BE scope brand theo cùng tập product
  // đang list, khớp với product grid + attribute filter.
  const searchText = Array.isArray(query?.text) ? query.text[0] : query?.text;
  const { data, isLoading, error } = useBrandsQuery({
    limit: 10,
    slug,
    ...(searchText ? { text: searchText } : {}),
    actions: "filters",
  });
  const selectedBrands = query?.brand ? (query.brand as string).split(",") : [];
  const [formState, setFormState] = React.useState<string[]>(selectedBrands);
  // Đồng bộ lại khi query.brand đổi (điều chỉnh state lúc render, không effect).
  const [syncedBrand, setSyncedBrand] = React.useState(query?.brand);
  if (syncedBrand !== query?.brand) {
    setSyncedBrand(query?.brand);
    setFormState(selectedBrands);
  }
  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>{error.message}</p>;

  function handleItemClick(e: React.FormEvent<HTMLInputElement>): void {
    const { value } = e.currentTarget;
    const currentFormState = formState.includes(value)
      ? formState.filter((i) => i !== value)
      : [...formState, value];
    setFormState(currentFormState);
    const restQuery = { ...query };
    delete restQuery.brand;
    router.push(
      {
        pathname,
        query: {
          ...restQuery,
          ...(!!currentFormState.length
            ? { brand: currentFormState.join(",") }
            : {}),
        },
      },
      undefined,
      { scroll: false },
    );
  }
  const items = data?.brands;

  return (
    <div className="block border-b border-gray-300 pb-7 mb-7">
      <h3 className="text-heading text-sm md:text-base font-semibold mb-7">
        {t("text-brands")}
      </h3>
      <div className="mt-2 flex flex-col space-y-4">
        {items?.map((item) => (
          <CheckBox
            key={item.id}
            label={item.name}
            name={item.name.toLowerCase()}
            checked={formState.includes(item.slug)}
            value={item.slug}
            onChange={handleItemClick}
          />
        ))}
      </div>
    </div>
  );
};
