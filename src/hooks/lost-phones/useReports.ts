"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getReports } from "@/api/lost-phones.api";
import { queryKeys } from "@/lib/query-keys";
import { REPORTS_FILTERS, type ReportsFilters } from "@/types/filter";

/** GET /lost-phones/dashboard — قائمة بترقيم خادمي وإلغاء تلقائي للطلبات القديمة. */
export function useReports(filters?: Partial<ReportsFilters>) {
  const queryFilters: ReportsFilters = {
    ...REPORTS_FILTERS,
    ...filters,
  };

  return useQuery({
    queryKey: queryKeys.reports.list(queryFilters as Record<string, unknown>),
    queryFn: ({ signal }) => getReports(queryFilters, signal),
    placeholderData: keepPreviousData,
    staleTime: 20_000,
  });
}
