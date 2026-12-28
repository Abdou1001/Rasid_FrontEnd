"use client";

import { useQuery } from "@tanstack/react-query";
import { getMonthlyStatistics } from "@/api/dashboard.api";
import { queryKeys } from "@/lib/query-keys";

/** GET /dashboard/monthly-statistics?year&month */
export function useMonthlyStatistics(year: number, month: number) {
  return useQuery({
    queryKey: queryKeys.dashboard.monthly(year, month),
    queryFn: ({ signal }) => getMonthlyStatistics(year, month, signal),
    staleTime: 5 * 60_000,
  });
}
