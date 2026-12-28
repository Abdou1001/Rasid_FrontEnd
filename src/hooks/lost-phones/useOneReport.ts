"use client";

import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getReportById } from "@/api/lost-phones.api";
import { queryKeys } from "@/lib/query-keys";

export function useOneReport(id: string) {
  return useQuery({
    queryKey: queryKeys.reports.detail(id),
    queryFn: ({ signal }) => getReportById(id, signal),
    enabled: Boolean(id),
    staleTime: 20_000,
  });
}

/** تحميل مسبق عند مرور المؤشر على صف البلاغ لجعل الانتقال فوريًا. */
export function usePrefetchReport() {
  const queryClient = useQueryClient();
  return useCallback(
    (id: string | undefined) => {
      if (!id) return;
      void queryClient.prefetchQuery({
        queryKey: queryKeys.reports.detail(id),
        queryFn: ({ signal }) => getReportById(id, signal),
        staleTime: 20_000,
      });
    },
    [queryClient],
  );
}
