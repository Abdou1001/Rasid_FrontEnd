"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getShops } from "@/api/users.api";
import { queryKeys } from "@/lib/query-keys";
import { SHOPS_FILTERS, type ShopsFilters } from "@/types/filter";

/** GET /users مع الاحتفاظ ببيانات الصفحة السابقة وإلغاء الطلبات القديمة. */
export function useShops(filters?: Partial<ShopsFilters>) {
  const queryFilters: ShopsFilters = {
    ...SHOPS_FILTERS,
    ...filters,
  };

  return useQuery({
    queryKey: queryKeys.shops.list(queryFilters as Record<string, unknown>),
    queryFn: ({ signal }) => getShops(queryFilters, signal),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}
