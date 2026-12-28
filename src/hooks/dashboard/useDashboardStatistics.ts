"use client";

import { useQuery } from "@tanstack/react-query";
import { getDashboardStatistics } from "@/api/dashboard.api";
import { queryKeys } from "@/lib/query-keys";

/** GET /dashboard/statistics — مخزنة في Redis لمدة 5 دقائق على الخادم. */
export function useDashboardStatistics() {
  return useQuery({
    queryKey: queryKeys.dashboard.statistics(),
    queryFn: ({ signal }) => getDashboardStatistics(signal),
    staleTime: 2 * 60_000,
  });
}
