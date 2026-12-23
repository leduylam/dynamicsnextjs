import { QueryOptionsType } from "@framework/types";
import { API_ENDPOINTS } from "@framework/utils/api-endpoints";
import http from "@framework/utils/http";
import type { CollectionDetail } from "@components/collection/collection-top-bar";
import { useQuery } from "@tanstack/react-query";

export const fetchCollection = async () => {
  const { data } = await http.get(API_ENDPOINTS.COLLECTION);
  return data;
};
export const findCollecitonBySlug = async ({ slug }: { slug: string }) => {
  // API bọc phong bì {success, data} — bóc ở đây để caller nhận thẳng collection.
  const { data } = await http.get<{ data: CollectionDetail }>(`${API_ENDPOINTS.COLLECTION}/${slug}`);
  return data?.data ?? null;
};

export const useCollectionQuery = (option: QueryOptionsType) => {
  return useQuery({
    queryKey: [API_ENDPOINTS.COLLECTION, option],
    queryFn: () => fetchCollection(),
  });
};
