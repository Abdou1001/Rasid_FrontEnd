"use client";

import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getShopById } from "@/api/users.api";
import { queryKeys } from "@/lib/query-keys";

export function useOneShop(id: string) {
  return useQuery({
    queryKey: queryKeys.shops.detail(id),
    queryFn: ({ signal }) => getShopById(id, signal),
    enabled: Boolean(id),
    staleTime: 30_000,
  });
}

/** تحميل مسبق عند مرور المؤشر على صف المحل لجعل الانتقال لتفاصيله فوريًا. */
export function usePrefetchShop() {
  const queryClient = useQueryClient();
  return useCallback(
    (id: string | undefined) => {
      if (!id) return;
      void queryClient.prefetchQuery({
        queryKey: queryKeys.shops.detail(id),
        queryFn: ({ signal }) => getShopById(id, signal),
        staleTime: 30_000,
      });
    },
    [queryClient],
  );
}
