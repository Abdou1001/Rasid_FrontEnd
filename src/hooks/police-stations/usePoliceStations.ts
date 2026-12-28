"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getPoliceStations } from "@/api/police-stations.api";
import { queryKeys } from "@/lib/query-keys";
import {
  POLICE_STATIONS_FILTERS,
  type PoliceStationsFilters,
} from "@/types/filter";

/** GET /police-stations/dashboard */
export function usePoliceStations(filters?: Partial<PoliceStationsFilters>) {
  const queryFilters: PoliceStationsFilters = {
    ...POLICE_STATIONS_FILTERS,
    ...filters,
  };

  return useQuery({
    queryKey: queryKeys.policeStations.list(queryFilters as Record<string, unknown>),
    queryFn: ({ signal }) => getPoliceStations(queryFilters, signal),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}
