import { QueryOptionsType } from "@framework/types";
import http from "@framework/utils/http";
import { API_ENDPOINTS } from "@framework/utils/api-endpoints";
import { adaptAttributes } from "@framework/utils/adapt";
import { useRouter } from "next/router";
import { useQuery } from "@tanstack/react-query";

export const fetchSizes = async (
  options: QueryOptionsType & { locale?: string } = {},
) => {
  const { slug, text, locale, ...query } = options;
  const normalizedSlug = Array.isArray(slug) ? slug.join("/") : slug;
  const normalizedSearch = Array.isArray(text) ? text[0] : text;
  // BE (ProductController@getAttributes → filterBuilder) scope attributes theo
  // `category_slug` + `search`, KHÔNG đọc `slug`/`text`. Không map → filter panel
  // trả TẤT CẢ attributes toàn site thay vì attributes của tập product đang list.
  const { data } = await http.get(API_ENDPOINTS.SIZES, {
    params: {
      ...query,
      // locale trang → BE trả display_name/display_label đúng ngôn ngữ
      ...(locale ? { locale } : {}),
      ...(normalizedSlug ? { category_slug: normalizedSlug } : {}),
      ...(normalizedSearch ? { search: normalizedSearch } : {}),
    },
  });
  // Mảng phẳng [{id,name,code,display_name,value,label,display_label}].
  return adaptAttributes(data);
};

export const useSizeQuery = (options: QueryOptionsType = {}) => {
  const { locale } = useRouter();
  const normalizedSlug = Array.isArray(options.slug)
    ? options.slug.join("/")
    : options.slug;

  return useQuery({
    queryKey: [API_ENDPOINTS.SIZES, { ...options, slug: normalizedSlug, locale }],
    queryFn: () =>
      fetchSizes({
        ...options,
        slug: normalizedSlug,
        locale,
      }),
    staleTime: 1000 * 60 * 10,
  });
};
